import { NavMenu } from "@shopify/app-bridge-react";

/**
 * A component that configures App Bridge and provides it to the rest of the app.
 */
export function AppBridgeProvider({ children }) {
  return (
    <>
      <NavMenu>
        <a href="/" rel="home">Category Master</a>
        <a href="/settings">Settings</a>
      </NavMenu>
      {children}
    </>
  );
}
