import { apiGet } from "../../shared/api";

type Ticket = {
  id: string;
  customerName: string;
  subject: string;
  status: string;
};

type TicketResponse = { items: Ticket[] };

export default async function SupportPage() {
  const data = await apiGet<TicketResponse>("/ops/support/tickets");

  return (
    <section className="panel">
      <h1 className="section-title">客服工单</h1>
      <p className="text-muted">
        聚合客户投诉、支付与物流异常、技术支持。配合分派、标签与 SLA 监控，帮助客服快速闭环。
      </p>
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>工单号</th>
              <th>客户</th>
              <th>主题</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            {data.items?.map((t) => (
              <tr key={t.id}>
                <td>{t.id}</td>
                <td>{t.customerName}</td>
                <td>{t.subject}</td>
                <td>
                  <span className="badge badge--neutral">{t.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
