/* global CONFIG */
import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Stack,
  Link,
  Alert,
  Skeleton,
  Divider
} from "@mui/material";
import LaunchIcon from "@mui/icons-material/Launch";

// About page. If config.json defines `ui.about` (same shape as the EGA Beacon
// Template UI 2.0: logos, descriptions, fundingOrgs), that content is shown.
// Otherwise, falls back to the service information from the API `/info`.
export default function About() {
  const about = window.CONFIG?.ui?.about;
  const hasConfigContent =
    about &&
    (about.logos?.length > 0 ||
      about.descriptions?.length > 0 ||
      about.fundingOrgs?.length > 0);

  return hasConfigContent ? <ConfigAbout about={about} /> : <InfoAbout />;
}

const isLogoPath = (logo) => typeof logo === "string" && logo.trim() !== "";

function ConfigAbout({ about }) {
  const UI = window.CONFIG?.ui || {};
  const primary = UI.colors?.primary || "#3176B1";

  const logos = (about.logos || []).filter(isLogoPath);
  // Paragraphs come from config.json (controlled by the deployer) and may
  // contain simple HTML such as <b> or links.
  const descriptions = about.descriptions || [];
  const fundingOrgs = about.fundingOrgs || [];

  const sectionTitleSx = { fontWeight: 700, fontSize: "16px", color: primary };
  const hideBrokenImage = (e) => {
    e.currentTarget.style.display = "none";
  };

  return (
    <Box
      sx={{
        mt: 5,
        mb: 5,
        p: "2rem",
        pt: 7,
        display: "flex",
        justifyContent: "center",
        backgroundColor: "white",
        borderRadius: 3,
      }}
    >
      <Box sx={{ width: { xs: "100%", md: "80%" } }}>
        <Typography variant="h5" sx={sectionTitleSx}>
          About
        </Typography>

        {logos.length > 0 && (
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
              mt: 2,
              mb: 3,
            }}
          >
            {logos.map((logo, index) => (
              <Box
                key={`about-logo-${index}`}
                component="img"
                src={logo}
                alt={`About logo ${index + 1}`}
                sx={{ maxWidth: "120px", maxHeight: "55px", objectFit: "contain" }}
                onError={hideBrokenImage}
              />
            ))}
          </Box>
        )}

        {descriptions.map((text, index) => (
          <Typography
            key={`about-description-${index}`}
            sx={{
              fontWeight: 400,
              fontSize: "14px",
              mb: 2,
              textAlign: "justify",
              "& b, & strong": { color: primary, fontWeight: 700 },
              "& a": { color: primary },
            }}
            dangerouslySetInnerHTML={{ __html: text }}
          />
        ))}

        {fundingOrgs.map((org, orgIndex) => (
          <Box key={`funding-org-${orgIndex}`}>
            {org.title && (
              <Typography variant="h5" sx={{ ...sectionTitleSx, mt: 6 }}>
                {org.title}
              </Typography>
            )}
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexWrap: "wrap",
                gap: { xs: 4, md: 8, lg: 14 },
                mt: 2,
                mb: 3,
              }}
            >
              {(org.logos || []).filter(isLogoPath).map((logo, index) => (
                <Box
                  key={`funding-logo-${orgIndex}-${index}`}
                  component="img"
                  src={logo}
                  alt={`${org.title || "Funding organization"} logo ${index + 1}`}
                  sx={{ maxWidth: "150px", maxHeight: "55px", objectFit: "contain" }}
                  onError={hideBrokenImage}
                />
              ))}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function InfoAbout() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(true);

  const UI = (window.CONFIG?.ui) || {};
  const primary = UI.colors?.primary || "#3176B1";
  const dark = UI.colors?.darkPrimary || "#173D5D";

  useEffect(() => {
    const ac = new AbortController();
    (async () => {
      try {
        const res = await fetch(`${window.CONFIG.apiUrl}/info`, {
          cache: "no-store",
          signal: ac.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        setData(json);
      } catch (e) {
        setErr(e);
      } finally {
        setLoading(false);
      }
    })();
    return () => ac.abort();
  }, []);

  const meta = data?.meta || {};
  const resp = useMemo(() => data?.response || {}, [data]);

  const title = resp.name || UI.title || "About";
  const description =
    resp.description ||
    "Service information and contacts for this Beacon Network instance.";

  const org = resp.organization || {};
  const website = resp.welcomeUrl || resp.homepage || resp.alternativeUrl || null;

  const chips = [
    resp.environment && `env: ${ resp.environment }`,
    (resp.version || meta.version) && `version: ${ resp.version || meta.version }`,
    (resp.apiVersion || meta.apiVersion) && `api: ${ resp.apiVersion || meta.apiVersion }`,
    meta.beaconId && `beaconId: ${ meta.beaconId }`,
    resp.id && `id: ${ resp.id }`,
  ].filter(Boolean);

  if (loading) {
    return (
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        <Skeleton variant="text" width={ 260 } height={ 40 } />
        <Skeleton variant="rounded" height={ 120 } sx={{ mt: 2 }} />
        <Skeleton variant="rounded" height={ 220 } sx={{ mt: 2 }} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, display: "grid", gap: 3 }}>
      <Box 
        sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}
      >
        <Typography variant="h4" sx={{ fontWeight: 800, color: dark }}>
          {title}
        </Typography>
      </Box>

      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent>
          <Typography sx={{ mb: 1.5, color: "#333" }}>{ description }</Typography>
          {chips.length > 0 && (
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
              {chips.map((c, i) => (
                <Chip key={ i } label={ c } size="small" />
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
          gap: 2,
        }}
      >
        <Card variant="outlined" sx={{ borderRadius: 2, height: "100%" }}>
          <CardContent>
            <Typography sx={{ fontWeight: 700, color: dark, mb: 1 }}>
              Service
            </Typography>
            <Fact label="Service ID" value={ resp.id || "—" } />
            <Fact label="Beacon ID" value={ meta.beaconId || "—" } />
            <Fact label="API version" value={ resp.apiVersion || meta.apiVersion || "—" } />
            <Fact label="Service version" value={ resp.version || "—" } />
            <Fact label="Environment" value={ resp.environment || "—" } />
            {resp.createDateTime && (
              <Fact label="Created" value={ resp.createDateTime } />
            )}
            {resp.updateDateTime && (
              <Fact label="Updated" value={ resp.updateDateTime } />
            )}
            {website && (
              <Fact
                label="Website"
                value={
                  <Link href={website} target="_blank" rel="noreferrer" sx={{ color: primary }}>
                    {website} <LaunchIcon sx={{ fontSize: 16, ml: 0.5 }} />
                  </Link>
                }
              />
            )}
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ borderRadius: 2, height: "100%" }}>
          <CardContent>
            <Typography sx={{ fontWeight: 700, color: dark, mb: 1 }}>
              Organization
            </Typography>
            <Fact label="Name" value={ org.name || "—" } />
            <Fact label="Description" value={org.description || "—"} />
            { org.address && <Fact label="Address" value={ org.address } />}
            { org.contactUrl && (
              <Fact
                label="Contact"
                value={
                  <Link href={ org.contactUrl } target="_blank" rel="noreferrer" 
                    sx={{ color: primary }}>
                    { org.contactUrl }
                  </Link>
                }
              />
            )}
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}

function Fact({ label, value }) {
  return (
    <Box sx={{ mb: 1.2 }}>
      <Typography sx={{ fontSize: 12, color: "#666" }}>{label}</Typography>
      <Typography sx={{ fontWeight: 600, wordBreak: "break-word" }}>
        {value ?? "—"}
      </Typography>
      <Divider sx={{ mt: 1 }} />
    </Box>
  );
}
