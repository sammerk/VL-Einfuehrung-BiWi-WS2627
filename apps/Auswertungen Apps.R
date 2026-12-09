# App: Lehrkräftewissen Uqual #########
library(tidyverse)
library(googlesheets4)

# Öffentliches Sheet, kein Google-Login nötig
gs4_deauth()
url <- "https://docs.google.com/spreadsheets/d/1Gk6aRTdfF_KftuLhukly7VUd7gwxOdejypDEe_2CWsU/edit?usp=sharing"

# Standardisierte Effekte von PPK auf das mittlere Niveau (Voss et al. 2022, Tab. 4)
studie <- tribble(
  ~dim, ~name,                    ~r,
  "s0", "Kognitive Aktivierung",  0.216,
  "s1", "Unterstützung",          0.520,
  "s2", "Klassenstörungen",      -0.280,
  "s3", "Monitoring",             0.371
) |>
  mutate(label = fct_inorder(sprintf("%s\n(Studie: β = %.2f)", name, r)))

einschaetzungen <- read_sheet(url, sheet = "lehrkraeftewissen-uqual-studis") |>
  filter(app == "lehrkraeftewissen-uqual-studis") |>
  # Zeitstempel sind UTC; Filter auf heute, 16-19 Uhr Ortszeit
  mutate(zeit = with_tz(ymd_hms(timestamp), "Europe/Berlin")) |>
  filter(as_date(zeit) == today(),
         hour(zeit) >= 16, hour(zeit) < 19) |>
  # Mehrfach gesendete Einschätzungen: jeweils die letzte pro ID
  arrange(desc(timestamp)) |>
  distinct(id, .keep_all = TRUE) |>
  pivot_longer(s0:s3, names_to = "dim", values_to = "r_studi") |>
  mutate(r_studi = r_studi / 100) |>
  left_join(studie, by = "dim") |>
  mutate(label = factor(label, levels = levels(studie$label)))

# Farben aus der App
farben <- c(s0 = "#A51E37", s1 = "#0069AA", s2 = "#D29600", s3 = "#82B9A0")
ink <- "#32414B"; karte <- "#EEE9DD"; linie <- "#D3CBB5"

# Regressionsgeraden bei standardisierten Variablen: y = r * x
ggplot(einschaetzungen) +
  geom_abline(data = studie, aes(slope = r, intercept = 0),
              color = "#A51E37", linewidth = 0.6, linetype = "dashed") +
  geom_abline(aes(slope = r_studi, intercept = 0, group = id, color = dim),
              alpha = 0.4, linewidth = 0.5) +
  scale_color_manual(values = farben, guide = "none") +
  facet_wrap(~label, nrow = 1) +
  scale_x_continuous(breaks = -3:3, limits = c(-3, 3)) +
  scale_y_continuous(breaks = -3:3, limits = c(-3, 3)) +
  coord_fixed(xlim = c(-3, 3), ylim = c(-3, 3)) +
  labs(x = "Pädagogisches/Psychologisches Wissen", y = NULL,
       caption = "Gestrichelte Linie: Regressionsgerade aus der Studie; dünne Linien: Einschätzungen der Studierenden\nKlassenstörungen: höhere Werte = mehr Störungen") +
  theme_minimal(base_size = 11, base_family = "sans") +
  theme(
    text = element_text(color = ink),
    axis.text = element_text(color = ink, size = 8),
    axis.title.x = element_text(size = 9, margin = margin(t = 8)),
    panel.background = element_rect(fill = karte, color = NA),
    panel.grid.major = element_line(color = linie, linewidth = 0.4),
    panel.grid.minor = element_blank(),
    panel.spacing = unit(1.2, "lines"),
    strip.text = element_text(face = "bold", size = 10, hjust = 0, color = ink),
    plot.background = element_rect(fill = karte, color = linie, linewidth = 0.8),
    plot.margin = margin(15, 20, 12, 20),
    plot.caption = element_text(hjust = 0, size = 10, color = "#5A6872",
                                margin = margin(t = 10))
  )
