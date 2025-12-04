import { apiGet } from "@rbjt/shared/api";

type Order = {
  id: string;
  customerName: string;
  total: string | number;
  status: string;
};

type OrdersResponse = { items: Order[] };

export default async function OrdersPage() {
  const data = await apiGet<OrdersResponse>("/ops/orders");

  return (
    <section className="panel">
      <h1 className="section-title">订单管理</h1>
      <p className="text-muted">
        支持运营、财务、客服查看全量订单，结合风控、库存、支付通道状态快速定位问题。
      </p>
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>订单号</th>
              <th>客户</th>
              <th>金额</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            {data.items?.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.customerName}</td>
                <td>{o.total}</td>
                <td>
                  <span className="badge badge--neutral">{o.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
