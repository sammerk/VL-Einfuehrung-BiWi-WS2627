library(exams)

exams2ilias(
    file = c(
    #exercises_files/Teil 1 - a mess/erkenntnisinteressen.Rmd",
    #"exercises_files/Teil 1 - a mess/quantiguetekrit-erkennen.Rmd",
    #"exercises_files/Teil 1 - a mess/steigerung-interne-validitaet.Rmd",
      #  "exercises_files/Teil 2 - Professionalitaet/professionprofessionaliteatetcerkennen.Rmd"
       # "exercises_files/Teil 2 - Professionalitaet/teacher-added-value-lesen.Rmd",
        # zeichnen aufgabe
      #  "exercises_files/Teil 3 - Unterricht/perspektive-erkennen.Rmd"
      #  "exercises_files/Teil 3 - Unterricht/av-uv-mev-identifizieren-mediation.Rmd"
        "exercises_files/Teil 3 - Unterricht/wirkkette-basisdimensionen-mc.Rmd"
    ),
    n = 1,
    name = "Probeklausur",
    verbose = TRUE,
    points = 10
)


exams2qti21()
