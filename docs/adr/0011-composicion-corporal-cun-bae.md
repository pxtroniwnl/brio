# 0011 · IMC y % de grasa estimado con CUN-BAE

- **Estado:** aceptada (30 nov 2026).
- **Contexto:** el usuario quiere ver IMC y % de grasa aunque no tenga cómo medirlo, con la fórmula más exacta disponible a partir de altura, edad, sexo y peso, y con intervalo de confianza.
- **Decisión:**
  - IMC = kg / m², con categorías de la OMS.
  - % de grasa con **CUN-BAE** (Gómez-Ambrosi et al., *Diabetes Care* 2012;35:383-388, [PMC3263863](https://pmc.ncbi.nlm.nih.gov/articles/PMC3263863/)):
    `BF% = −44.988 + 0.503·edad + 10.689·sexo + 3.172·IMC − 0.026·IMC² + 0.181·IMC·sexo − 0.02·IMC·edad − 0.005·IMC²·sexo + 0.00021·IMC²·edad` (hombre 0, mujer 1).
    - Validada en 6.510 adultos blancos de 18 a 80 años contra pletismografía: r = 0,89; SEE 4,66 % (hombres 5,20; mujeres 4,36).
    - Fue el mejor estimador de los comparados en ese estudio.
  - Intervalo del 95 %: ±1,96 × SEE según el sexo. "Prefiero no decir" usa el promedio de ambas fórmulas y el SEE total.
  - El IMC y el estimado se **guardan con cada registro de peso** (`body_weight.bmi`, `fat_est_pct`), así el historial no cambia si luego cambian la edad o la altura.
  - Una medición de la persona (`fat_pct`) reemplaza al estimado durante 30 días.
  - Al agregar la altura por primera vez se rellenan los registros viejos.
- **Consecuencias:**
  - En gente con mucho músculo, IMC y CUN-BAE sobreestiman la grasa; la app lo dice y ofrece registrar una medición.
  - Fuera de 18–80 años la fórmula no está validada (`outOfRange`).
  - La población de origen es española y blanca; en otras poblaciones el error puede ser mayor.
