import { apiGet } from "@rbjt/shared/api";

type User = {
  id: string;
  email: string;
  company: string;
  createdAt: string;
};

type UsersResponse = { items: User[] };

export default async function UsersPage() {
  const data = await apiGet<UsersResponse>("/ops/users");

  return (
    <section className="panel">
      <h1 className="section-title">用户管理</h1>
      <p className="text-muted">
        统一的用户中心，便于风控、权限与客服协同。支持二次审核、关联企业与高危动作留痕。
      </p>
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>用户ID</th>
              <th>邮箱</th>
              <th>公司</th>
              <th>注册时间</th>
            </tr>
          </thead>
          <tbody>
            {data.items?.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.email}</td>
                <td>{u.company}</td>
                <td>{u.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
