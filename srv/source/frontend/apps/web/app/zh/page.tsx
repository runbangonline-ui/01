export default function ZhHomePage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <h1 style={{ fontSize: "2.5rem", marginBottom: "1rem", color: "#005bbb" }}>
        RBJT Global 润邦集团
      </h1>
      <p style={{ fontSize: "1.2rem", marginBottom: "0.5rem" }}>
        汽车连接器、端子、线束一站式供应商。
      </p>
      <p style={{ color: "#555" }}>
        官网前端 v1.0 已上线，更多功能建设中……
      </p>
    </main>
  );
}
