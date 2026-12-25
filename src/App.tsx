import { ConfigProvider, App as AntdApp } from "antd";
import "./App.css";
import AppRoute from "./apps/AppRoute";

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#2563eb",
          colorInfo: "#2563eb",
          colorSuccess: "#10b981",
          colorWarning: "#f59e0b",
          colorError: "#ef4444",
          borderRadius: 10,
          fontFamily:
            '"Inter", "Plus Jakarta Sans", "Noto Sans Khmer", system-ui, -apple-system, sans-serif',
          colorBgContainer: "#ffffff",
          colorBorderSecondary: "#e2e8f0",
        },
        components: {
          Button: {
            borderRadius: 10,
            controlHeight: 38,
            fontWeight: 500,
          },
          Input: {
            borderRadius: 10,
            controlHeight: 38,
          },
          Select: {
            borderRadius: 10,
            controlHeight: 38,
          },
          InputNumber: {
            borderRadius: 10,
            controlHeight: 38,
          },
          Table: {
            headerBg: "#f8fafc",
            headerColor: "#475569",
            headerBorderRadius: 10,
            rowHoverBg: "#f8fafc",
          },
          Modal: {
            borderRadiusLG: 16,
          },
        },
      }}
    >
      <AntdApp>
        <AppRoute />
      </AntdApp>
    </ConfigProvider>
  );
}

export default App;
