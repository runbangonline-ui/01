const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const { calculateQuote } = require('./lib/pricingEngine');
const { buildQuoteMessage } = require('./lib/messageTemplate');

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(cors());

const pool = mysql.createPool({
  host: process.env.DB_HOST || process.env.MYSQL_HOST || 'db',
  user: process.env.DB_USER || process.env.MYSQL_USER || 'rbjt_app',
  password: process.env.DB_PASS || process.env.MYSQL_PASSWORD || 'rbjt_app_pwd',
  database: process.env.DB_NAME || process.env.MYSQL_DATABASE || 'rbjt_prod',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const buildRequestNo = () => {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `QT-${ymd}-${suffix}`;
};

const getTemplate = async (conn, templateCode) => {
  const [rows] = await conn.query(
    `SELECT * FROM quote_templates WHERE template_code=? AND enabled=1 LIMIT 1`,
    [templateCode || 'RBJT_STD_V1']
  );
  return rows[0] || null;
};

const getLane = async (conn, { destinationCountry, incoterm, laneCode }) => {
  if (laneCode) {
    const [rowsByCode] = await conn.query(
      'SELECT * FROM shipping_lanes WHERE lane_code=? AND enabled=1 LIMIT 1',
      [laneCode]
    );
    if (rowsByCode[0]) return rowsByCode[0];
  }

  const [rows] = await conn.query(
    `SELECT * FROM shipping_lanes
     WHERE origin_country='CN' AND destination_country=? AND incoterm=? AND enabled=1
     ORDER BY id DESC LIMIT 1`,
    [destinationCountry, incoterm]
  );
  return rows[0] || null;
};

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'quotation-service', time: new Date().toISOString() });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

app.post('/quotes/calculate', async (req, res) => {
  let conn = null;
  try {
    const {
      customer_name,
      customer_email,
      customer_whatsapp,
      destination_country,
      incoterm,
      quote_currency = 'USD',
      exchange_rate_to_usd = 1,
      template_code = 'RBJT_STD_V1',
      lane_code = null,
      source_site = 'unknown',
      source_page = null,
      contact_channel = 'email',
      profit_rate,
      remarks,
      items = [],
    } = req.body || {};

    if (!customer_name || !destination_country || !incoterm) {
      return res.status(400).json({
        status: 'error',
        message: 'customer_name, destination_country, incoterm are required',
      });
    }

    if (!customer_email && !customer_whatsapp) {
      return res.status(400).json({
        status: 'error',
        message: 'customer_email or customer_whatsapp is required',
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ status: 'error', message: 'items must be a non-empty array' });
    }

    conn = await pool.getConnection();
    await conn.beginTransaction();

    const requestNo = buildRequestNo();
    const [requestResult] = await conn.query(
      `INSERT INTO quote_requests (
        request_no, customer_name, customer_email, customer_whatsapp,
        destination_country, incoterm, exchange_rate_to_usd, quote_currency,
        source_site, source_page, contact_channel, status, remarks
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?)`,
      [
        requestNo,
        customer_name,
        customer_email || null,
        customer_whatsapp || null,
        destination_country,
        incoterm,
        exchange_rate_to_usd,
        quote_currency,
        source_site,
        source_page,
        contact_channel,
        remarks || null,
      ]
    );

    const quoteRequestId = requestResult.insertId;
    for (const item of items) {
      await conn.query(
        `INSERT INTO quote_request_items (
          quote_request_id, product_sku, product_name, quantity, unit_cost_usd, weight_kg, volume_cbm, carton_count, custom_markup_rate
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          quoteRequestId,
          item.product_sku,
          item.product_name,
          item.quantity,
          item.unit_cost_usd,
          item.weight_kg || 0,
          item.volume_cbm || 0,
          item.carton_count || 0,
          item.custom_markup_rate || null,
        ]
      );
    }

    const template = await getTemplate(conn, template_code);
    if (!template) {
      throw new Error(`Template not found: ${template_code}`);
    }

    const lane = await getLane(conn, {
      destinationCountry: destination_country,
      incoterm,
      laneCode: lane_code,
    });

    const quote = calculateQuote({
      template,
      lane,
      request: { profit_rate, exchange_rate_to_usd, quote_currency },
      items,
    });

    const [quoteResult] = await conn.query(
      `INSERT INTO quote_results (
        quote_request_id, template_id, lane_id, currency,
        product_cost_usd, shipping_cost_usd, management_cost_usd, finance_cost_usd, tax_cost_usd,
        subtotal_usd, profit_amount_usd, quote_total_usd, quote_total_local, avg_unit_price_local, formula_snapshot
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        quoteRequestId,
        template.id,
        lane ? lane.id : null,
        quote.currency,
        quote.productCostUsd,
        quote.shippingCostUsd,
        quote.managementCostUsd,
        quote.financeCostUsd,
        quote.taxCostUsd,
        quote.subtotalUsd,
        quote.profitAmountUsd,
        quote.quoteTotalUsd,
        quote.quoteTotalLocal,
        quote.avgUnitPriceLocal,
        JSON.stringify(quote.formulaSnapshot),
      ]
    );

    await conn.query(`UPDATE quote_requests SET status='calculated' WHERE id=?`, [quoteRequestId]);
    await conn.query(
      `INSERT INTO quote_sync_outbox (quote_request_id, provider, payload, sync_status)
       VALUES (?, 'odoo', ?, 'pending')`,
      [
        quoteRequestId,
        JSON.stringify({
          request_no: requestNo,
          source_site,
          customer_name,
          customer_email,
          customer_whatsapp,
          destination_country,
          incoterm,
          quote_total_usd: quote.quoteTotalUsd,
        }),
      ]
    );

    await conn.commit();

    const message = buildQuoteMessage({
      customerName: customer_name,
      items,
      quote,
      lane,
      requestNo,
      sourceSite: source_site,
    });

    res.json({
      status: 'ok',
      quote_request_id: quoteRequestId,
      quote_result_id: quoteResult.insertId,
      request_no: requestNo,
      lane_used: lane ? lane.lane_code : 'template_fallback',
      quick_reply_message: message,
      quote,
    });
  } catch (e) {
    if (conn) {
      await conn.rollback();
      return res.status(500).json({ status: 'error', message: e.message });
    }

    const {
      customer_name,
      destination_country,
      incoterm,
      quote_currency = 'USD',
      exchange_rate_to_usd = 1,
      source_site = 'unknown',
      items = [],
      profit_rate,
    } = req.body || {};

    const fallbackTemplate = {
      product_markup_rate: 0.08,
      management_rate: 0.02,
      finance_rate: 0.015,
      tax_rate: 0.03,
      default_profit_rate: 0.12,
    };
    const fallbackLane = {
      lane_code: `MEM-${destination_country || 'XX'}-${incoterm || 'N/A'}`,
      sea_fee_per_cbm_usd: 20,
      docs_fee_usd: 15,
      inspection_fee_usd: 0,
      insurance_rate: 0.0015,
      customs_fee_usd: 0,
      destination_port_fee_usd: 0,
      trucking_fee_usd: 0,
    };
    const quote = calculateQuote({
      template: fallbackTemplate,
      lane: fallbackLane,
      request: { profit_rate, exchange_rate_to_usd, quote_currency },
      items,
    });
    const requestNo = buildRequestNo();
    const message = buildQuoteMessage({
      customerName: customer_name || 'Customer',
      items,
      quote,
      lane: fallbackLane,
      requestNo,
      sourceSite: source_site,
    });

    res.json({
      status: 'ok',
      quote_request_id: null,
      quote_result_id: null,
      request_no: requestNo,
      lane_used: fallbackLane.lane_code,
      quick_reply_message: message,
      quote,
      storage: 'memory-fallback',
    });
  } finally {
    if (conn) conn.release();
  }
});

app.get('/quotes/:requestNo', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT qr.request_no, qr.customer_name, qr.customer_email, qr.customer_whatsapp,
              qr.destination_country, qr.incoterm, qr.source_site, qr.source_page,
              qr.quote_currency, qr.status, qr.created_at,
              qres.quote_total_usd, qres.quote_total_local, qres.avg_unit_price_local, qres.formula_snapshot
       FROM quote_requests qr
       LEFT JOIN quote_results qres ON qres.quote_request_id = qr.id
       WHERE qr.request_no = ?
       LIMIT 1`,
      [req.params.requestNo]
    );

    if (!rows.length) {
      return res.status(404).json({ status: 'error', message: 'Quote request not found' });
    }

    res.json({ status: 'ok', quote: rows[0] });
  } catch (e) {
    res.status(500).json({ status: 'error', message: e.message });
  }
});

const port = process.env.PORT || 4105;
app.listen(port, () => {
  console.log(`RBJT quotation-service listening on port ${port}`);
});
