// Tables 1 and 2 in paper.pdf (page 5). Each score follows the method order below.
// null = not evaluated. A dagger marks a result reproduced by the paper authors.
// Keep the original rankings separate because the displayed means are rounded.
const methods = ["HER+DDPG", "HER-EBP", "CHER", "DTGSH", "CRL", "QRL", "TD-InfoNCE", "ARCPO"];

const successRates = [
  {
    family: "Fetch", task: "Reach",
    scores: ["1.00 ± 0.00", "1.00 ± 0.00", "1.00 ± 0.00", "1.00 ± 0.00", "1.00 ± 0.00", "0.98 ± 0.01", "0.99 ± 0.02", "1.00 ± 0.00"],
    best: ["HER+DDPG", "HER-EBP", "CHER", "DTGSH", "CRL", "ARCPO"], second: "TD-InfoNCE"
  },
  {
    family: "Fetch", task: "Push",
    scores: ["1.00 ± 0.00", "0.97 ± 0.01", "0.99 ± 0.01", "1.00 ± 0.00", "0.71 ± 0.09", "0.63 ± 0.00", "1.00 ± 0.00", "0.99 ± 0.01"],
    best: ["TD-InfoNCE"], second: "HER+DDPG"
  },
  {
    family: "Fetch", task: "PickAndPlace",
    scores: ["0.77 ± 0.20", "0.78 ± 0.01", "0.94 ± 0.03", "0.92 ± 0.02", "0.23 ± 0.10", "0.23 ± 0.15", "0.96 ± 0.01", "1.00 ± 0.00"],
    best: ["ARCPO"], second: "TD-InfoNCE"
  },
  {
    family: "Fetch", task: "Slide",
    scores: ["0.75 ± 0.01", "0.30 ± 0.07", "0.27 ± 0.05", "0.59 ± 0.03", "0.27 ± 0.13", "0.02 ± 0.01", "0.70 ± 0.12", "0.90 ± 0.02"],
    best: ["ARCPO"], second: "HER+DDPG"
  },
  {
    family: "HandManipulate", task: "Block Rot.Z",
    scores: ["0.90 ± 0.02", "0.84 ± 0.14", "0.95 ± 0.00", "0.97 ± 0.01", "0.08 ± 0.01", "0.40 ± 0.06†", "0.99 ± 0.00", "0.99 ± 0.00"],
    best: ["ARCPO"], second: "TD-InfoNCE"
  },
  {
    family: "HandManipulate", task: "Block Rot.XYZ",
    scores: ["0.30 ± 0.05", "0.56 ± 0.01", "0.81 ± 0.03", "0.49 ± 0.07", "0.01 ± 0.01", "0.08 ± 0.03†", "0.52 ± 0.07", "0.83 ± 0.01"],
    best: ["ARCPO"], second: "CHER"
  },
  {
    family: "HandManipulate", task: "Egg Rotate",
    scores: ["0.37 ± 0.36", "0.95 ± 0.01", "0.90 ± 0.02", "0.90 ± 0.01", "0.01 ± 0.01", "0.20 ± 0.03†", "0.68 ± 0.04", "0.98 ± 0.00"],
    best: ["ARCPO"], second: "HER-EBP"
  },
  {
    family: "HandManipulate", task: "Pen Rotate",
    scores: ["0.26 ± 0.01", "0.22 ± 0.00", "0.23 ± 0.03", "0.20 ± 0.02", "0.03 ± 0.01", "0.54 ± 0.01†", "0.32 ± 0.05", "0.33 ± 0.02"],
    best: ["QRL"], second: "ARCPO"
  },
  {
    family: "PointMaze", task: "U-Maze",
    scores: ["0.00 ± 0.01", "0.93 ± 0.04", "0.87 ± 0.06", "0.36 ± 0.03", "0.69 ± 0.07", null, "0.18 ± 0.02", "1.00 ± 0.00"],
    best: ["ARCPO"], second: "HER-EBP"
  },
  {
    family: "PointMaze", task: "Medium",
    scores: ["0.00 ± 0.01", "0.32 ± 0.11", "0.33 ± 0.13", "0.10 ± 0.01", "0.54 ± 0.10", null, "0.14 ± 0.01", "0.96 ± 0.00"],
    best: ["ARCPO"], second: "CRL"
  },
  {
    family: "PointMaze", task: "Medium Diverse-G",
    scores: ["0.00 ± 0.00", "0.13 ± 0.15", "0.15 ± 0.20", "0.13 ± 0.01", "0.58 ± 0.01", null, "0.09 ± 0.12", "1.00 ± 0.00"],
    best: ["ARCPO"], second: "CRL"
  },
  {
    family: "PointMaze", task: "Large",
    scores: ["0.00 ± 0.00", "0.06 ± 0.10", "0.05 ± 0.10", "0.07 ± 0.01", "0.43 ± 0.09", null, "0.14 ± 0.00", "0.54 ± 0.02"],
    best: ["ARCPO"], second: "CRL"
  },
];

const normalizedAuc = [
  {
    family: "Fetch", task: "Fetch (4 tasks)",
    scores: ["0.557", "0.303", "0.498", "0.786", "0.209", "0.073", "0.483", "0.916"],
    best: ["ARCPO"], second: "DTGSH"
  },
  {
    family: "HandManipulate", task: "HandManipulate (4 tasks)",
    scores: ["0.403", "0.528", "0.615", "0.507", "0.033", "0.234†", "0.527", "0.651"],
    best: ["ARCPO"], second: "CHER"
  },
  {
    family: "PointMaze", task: "PointMaze (4 tasks)",
    scores: ["0.001", "0.327", "0.307", "0.159", "0.612", null, "0.178", "0.799"],
    best: ["ARCPO"], second: "CRL"
  },
];
