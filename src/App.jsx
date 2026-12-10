import { useEffect, useState } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import { CssBaseline, Box } from "@mui/material";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AppRoutes from "./routes/AppRoutes";
import AuthGate from "./auth/AuthGate";
import { SelectedEntryProvider } from "./components/context/SelectedEntryContext";
import useNavItems from "./nav/useNavItems";

export default function App() {
  const [selectedTool, setSelectedTool] = useState(null);

  const CFG = window.CONFIG ?? {};
  const UI = CFG.ui ?? {};
  const LOGOS = UI.logos ?? {};

  const navItems = useNavItems(CFG);

  // Browser tab title follows ui.title from config.json (index.html only
  // provides the fallback shown before the config is loaded).
  useEffect(() => {
    if (UI.title) document.title = UI.title;
  }, [UI.title]);

  return (
      <SelectedEntryProvider>
        <Router>
          <AuthGate>
            <Box
              sx={{
                backgroundColor: "#F5F5F5",
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CssBaseline />

              <Navbar title={UI.title || "App"} main={LOGOS.main} navItems={navItems} />

              <Box component="main" sx={{ pt: 10, px: { xs: 2, md: 4 }, flexGrow: 1 }}>
                <AppRoutes
                  selectedTool={selectedTool}
                  setSelectedTool={setSelectedTool}
                />
              </Box>

              <Footer />
            </Box>
          </AuthGate>
        </Router>
      </SelectedEntryProvider>
    );
}