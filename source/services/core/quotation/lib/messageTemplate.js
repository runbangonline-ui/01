const toDisplayLeadTime = (lane) => {
  if (!lane || !lane.eta_days) return 'To be confirmed';
  return `${lane.eta_days} days`;
};

const buildQuoteMessage = ({ customerName, items, quote, lane, requestNo, sourceSite }) => {
  const firstItem = Array.isArray(items) && items.length ? items[0] : null;
  const productName = firstItem?.product_name || 'Custom Product';
  const quantity = firstItem?.quantity || quote?.totals?.totalQuantity || 0;

  return [
    `Hi ${customerName || 'friend'},`,
    '',
    'Based on your requirement:',
    `Request No: ${requestNo}`,
    `Source: ${sourceSite || 'unknown'}`,
    `Product: ${productName}`,
    `Quantity: ${quantity}`,
    `Price: ${quote.currency} ${quote.avgUnitPriceLocal} / pc`,
    `Lead time: ${toDisplayLeadTime(lane)}`,
    'We are factory direct supplier.',
    'Best regards',
  ].join('\n');
};

module.exports = {
  buildQuoteMessage,
};
