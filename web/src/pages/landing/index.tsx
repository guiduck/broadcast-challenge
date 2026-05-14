import GitHub from "@mui/icons-material/GitHub";
import Language from "@mui/icons-material/Language";
import LinkedIn from "@mui/icons-material/LinkedIn";
import { Box, Button, Card, CardContent, Container, Stack, Typography } from "@mui/material";
import { motion } from "framer-motion";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const previewItems = [
  ["Conexões", "3 áreas prontas para organizar contatos"],
  ["Contatos", "Listas por conexão, sem campos extras"],
  ["Mensagens", "Envio fake e agendamento no MVP"],
];

export function LandingPage() {
  const navigate = useNavigate();
  const [isTransitioning, setIsTransitioning] = useState(false);

  function handleEnterApp() {
    setIsTransitioning(true);
    window.setTimeout(() => navigate("/auth"), 420);
  }

  const heroAnimation = {
    opacity: 1,
    y: 0,
  };
  const previewAnimation = {
    backgroundColor: "rgba(255, 255, 255, 0.72)",
    scale: 1,
  };

  if (isTransitioning) {
    heroAnimation.opacity = 0;
    heroAnimation.y = -20;
    previewAnimation.backgroundColor = "#ffffff";
    previewAnimation.scale = 0.96;
  }

  return (
    <Box className="landing-background min-h-screen overflow-hidden">
      <Container maxWidth="lg" className="py-6">
        <Stack
          component="header"
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          className="mb-12"
        >
          <Typography variant="h6" fontWeight={800}>
            Broadcast Hub
          </Typography>
          <Button component={Link} to="/tokens" variant="text">
            Design tokens
          </Button>
        </Stack>

        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={6}
          alignItems="center"
          className="pb-16 pt-8"
        >
          <Box className="flex-1">
            <motion.div
              animate={heroAnimation}
              transition={{ duration: 0.35, ease: "easeOut" }}
            >
              <Typography variant="overline" color="primary" fontWeight={800}>
                Obrigado pela oportunidade
              </Typography>
              <Typography
                variant="h1"
                className="mt-3 max-w-3xl"
                sx={{ fontSize: { xs: 44, md: 68 }, lineHeight: 1.02 }}
              >
                Olá, eu sou Guilherme. Este é o Broadcast Hub.
              </Typography>
              <Typography
                variant="h6"
                color="text.secondary"
                className="mt-6 max-w-2xl"
                sx={{ lineHeight: 1.55 }}
              >
                Preparei este protótipo como ponto de partida para o desafio:
                um SaaS simples para conexões, contatos e mensagens fake
                agendadas, com foco em clareza, cuidado visual e arquitetura
                evolutiva.
              </Typography>

              <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap className="mt-8">
                <Button size="large" variant="contained" onClick={handleEnterApp}>
                  Entrar no Broadcast Hub
                </Button>
                <Button
                  size="large"
                  variant="outlined"
                  href="https://github.com/guiduck"
                  target="_blank"
                  rel="noreferrer"
                  startIcon={<GitHub />}
                  sx={{
                    borderColor: "#101828",
                    color: "#101828",
                    "&:hover": {
                      borderColor: "#101828",
                      backgroundColor: "rgb(16 24 40 / 6%)",
                    },
                  }}
                >
                  GitHub
                </Button>
                <Button
                  size="large"
                  variant="outlined"
                  href="https://www.linkedin.com/in/guilherme-figueiredo-73b32082/"
                  target="_blank"
                  rel="noreferrer"
                  startIcon={<LinkedIn />}
                  color="primary"
                >
                  LinkedIn
                </Button>
                <Button
                  size="large"
                  variant="outlined"
                  href="https://www.gfig.space"
                  target="_blank"
                  rel="noreferrer"
                  startIcon={<Language />}
                  color="warning"
                >
                  Portfólio
                </Button>
              </Stack>
            </motion.div>
          </Box>

          <motion.div
            animate={previewAnimation}
            transition={{ duration: 0.42, ease: "easeInOut" }}
            className="w-full max-w-md rounded-xl"
          >
            <Card>
              <CardContent className="space-y-5 p-6">
                <Typography variant="h5" fontWeight={800}>
                  Preview operacional
                </Typography>
                {previewItems.map(([title, description]) => (
                  <Box key={title} className="rounded-lg border border-slate-200 bg-white/70 p-4">
                    <Typography fontWeight={800}>{title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {description}
                    </Typography>
                  </Box>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </Stack>
      </Container>
    </Box>
  );
}
