import { AppBridgeProvider, QueryProvider, PolarisProvider } from "./components";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./Routes";
import { NavMenu } from "@shopify/app-bridge-react";

export default function App() {
  return (
    <PolarisProvider>
      <BrowserRouter>
        <AppBridgeProvider>
          <QueryProvider>
            <NavMenu>
              <a href="/" rel="home">Category Master</a>
              <a href="/settings">Settings</a>
            </NavMenu>
            <AppRoutes />
          </QueryProvider>
        </AppBridgeProvider>
      </BrowserRouter>
    </PolarisProvider>
  );
}
