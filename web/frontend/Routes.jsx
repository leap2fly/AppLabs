import { Routes, Route } from "react-router-dom";
import CategoryMaster from "./pages/CategoryMaster";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import ExitIframe from "./pages/ExitIframe";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<CategoryMaster />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/exitiframe" element={<ExitIframe />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
