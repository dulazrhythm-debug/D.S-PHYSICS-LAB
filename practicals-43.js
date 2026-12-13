const PRACTICALS_43 = [
  {
    num: 1,
    id: "p01",
    unit: { si: "01. මිනුම් උපකරණ", en: "01. Measurement" },
    name: {
      si: "වර්නියර් කැලිපරය භාවිතයෙන් මිනුම් ගැනීම",
      en: "Vernier Caliper Measurements"
    },
    aim: {
      si: "බාහිර හනු, අභ්‍යන්තර හනු සහ ගැඹුර මනින කූර (LC = 0.01 cm) භාවිතයෙන් වස්තුවක බාහිර විෂ්කම්භය, අභ්‍යන්තර විෂ්කම්භය සහ ගැඹුර මැනීම.",
      en: "Measure external diameter, internal bore diameter, and depth using external jaws, internal jaws, and depth rod (LC = 0.01 cm)."
    },
    apparatus: {
      si: [
        "වර්නියර් කැලිපරය (LC = 0.01 cm)",
        "ලෝහ සිලින්ඩරය",
        "හිස් වළල්ල / නළය (Hollow cylinder)",
        "කුඩා සිලින්ඩරාකාර භාජනය"
      ],
      en: [
        "Vernier Caliper (LC = 0.01 cm)",
        "Metal cylinder",
        "Hollow ring / tube",
        "Small cylindrical cup"
      ]
    },
    guards: {
      si: [
        "10 VSD = 9 MSD නිසා කුඩාතම මිනුම LC = 0.1 cm - 0.09 cm = 0.01 cm වේ.",
        "හනු චලනය කරන විට වස්තුවේ සැබෑ ප්‍රමාණය වෙනස් නොවේ.",
        "ගැඹුර මනින විට කැලිපරයේ කඳ භාජනයේ මුඛය මත හරි තිරස්ව තබන්න."
      ],
      en: [
        "10 VSD = 9 MSD gives Least Count LC = 0.01 cm.",
        "Moving the jaws does not alter the actual size of the specimen.",
        "Keep the main beam flush across the rim when measuring depth."
      ]
    },
    procedure: {
      si: [
        "බාහිර හනු, අභ්‍යන්තර හනු හෝ ගැඹුර මනින කූර mode එක තෝරන්න.",
        "Canvas එක මත drag කර හනු වස්තුවට ස්පර්ශ වන තෙක් ගෙන එන්න.",
        "ප්‍රධාන පරිමාණ පාඨාංකය (MSR) සහ සමපාත වර්නියර් කොටස (VSD) කියවන්න.",
        "මුළු පාඨාංකය = MSR + (VSD × 0.01 cm) ලෙස ගණනය කරන්න."
      ],
      en: [
        "Select External Jaws, Internal Jaws, or Depth Rod mode.",
        "Drag on the canvas until the jaws/rod lightly contact the specimen.",
        "Read Main Scale Reading (MSR) and coinciding Vernier division (VSD).",
        "Compute Total Reading = MSR + (VSD × 0.01 cm)."
      ]
    }
  },
  {
    num: 2,
    id: "p02",
    unit: { si: "01. මිනුම් උපකරණ", en: "01. Measurement" },
    name: {
      si: "මයික්‍රොමීටර ඉස්කුරුප්පු ආමානය භාවිතය",
      en: "Micrometer Screw Gauge"
    },
    aim: {
      si: "0.5 mm අන්තරාලය සහ කොටස් 50 ක් ඇති (LC = 0.01 mm) මයික්‍රොමීටරයෙන් කම්බියක විෂ්කම්භය හා තහඩුවක ඝනකම මැනීම.",
      en: "Measure diameter of a wire and thickness of a glass plate using a micrometer screw gauge (LC = 0.01 mm)."
    },
    apparatus: {
      si: [
        "මයික්‍රොමීටර ඉස්කුරුප්පු ආමානය (LC = 0.01 mm)",
        "තඹ / නයික්‍රෝම් කම්බිය",
        "වීදුරු තහඩුව"
      ],
      en: [
        "Micrometer Screw Gauge (LC = 0.01 mm)",
        "Copper / Nichrome wire",
        "Glass plate"
      ]
    },
    guards: {
      si: [
        "Sleeve පරිමාණයේ යටින් ඇති 0.5 mm රේඛාව පෙනේ නම් එය MSR එකට එකතු කිරීමට අමතක නොකරන්න.",
        "සෑම විටම Ratchet stop එකෙන් පමණක් කරකවන්න (click 2–3).",
        "ශුන්‍ය දෝෂය (Zero Error) ඇත්නම් අවසන් පාඨාංකයෙන් අඩු/එකතු කර නිවැරදි කරන්න."
      ],
      en: [
        "Do not miss the 0.5 mm half-division mark on the sleeve when visible.",
        "Always tighten using the ratchet stop (2–3 clicks).",
        "Apply zero-error correction to obtain the true reading."
      ]
    },
    procedure: {
      si: [
        "Anvil සහ Spindle ස්පර්ශ කර ශුන්‍ය දෝෂය පරීක්ෂා කරන්න.",
        "වස්තුව තබා ratchet එකෙන් සුමටව ස්පර්ශ කරන්න.",
        "MSR සහ datum රේඛාවට සමපාත Thimble කොටස (CSD) කියවන්න.",
        "පාඨාංකය = MSR + (CSD × 0.01 mm) ලෙස සොයන්න."
      ],
      en: [
        "Bring anvil and spindle together to check zero error.",
        "Insert the object and tighten smoothly via the ratchet.",
        "Read sleeve MSR and coinciding circular scale division (CSD).",
        "Calculate Reading = MSR + (CSD × 0.01 mm)."
      ]
    }
  }
];

const REMAINING_41 = [
  { num: 3, id: "p03", uSi: "01. මිනුම් උපකරණ", uEn: "01. Measurement", si: "සංචාරක අන්වීක්ෂයෙන් කේශනාලිකාවක අභ්‍යන්තර විෂ්කම්භය", en: "Travelling Microscope: Capillary Bore Diameter" },
  { num: 4, id: "p04", uSi: "01. මිනුම් උපකරණ", uEn: "01. Measurement", si: "ගෝලමානය මඟින් වක්‍රතා අරය (R) සෙවීම", en: "Radius of Curvature (R) Using Spherometer" },
  { num: 5, id: "p05", uSi: "02. යාන්ත්‍ර විද්‍යාව", uEn: "02. Mechanics", si: "බල සමාන්තරාස්‍ර නියමය සත්‍යාපනය", en: "Parallelogram Law of Forces" },
  { num: 6, id: "p06", uSi: "02. යාන්ත්‍ර විද්‍යාව", uEn: "02. Mechanics", si: "ඝර්ෂණ සංගුණකය සෙවීම (ආනත තලය)", en: "Coefficient of Friction (Inclined Plane)" },
  { num: 7, id: "p07", uSi: "02. යාන්ත්‍ර විද්‍යාව", uEn: "02. Mechanics", si: "නිව්ටන්ගේ දෙවන නියමය සත්‍යාපනය", en: "Verification of Newton's Second Law", graph: { xLabel: "F (N)", yLabel: "a (m/s²)", rows: 6 } },
  { num: 8, id: "p08", uSi: "02. යාන්ත්‍ර විද්‍යාව", uEn: "02. Mechanics", si: "ගුරුත්ව කේන්ද්‍රය (Center of Gravity) සෙවීම", en: "Center of Gravity of a Lamina" },
  { num: 9, id: "p09", uSi: "02. යාන්ත්‍ර විද්‍යාව", uEn: "02. Mechanics", si: "ඝූර්ණ නියමය (Principle of Moments) සත්‍යාපනය", en: "Principle of Moments" },
  { num: 10, id: "p10", uSi: "02. යාන්ත්‍ර විද්‍යාව", uEn: "02. Mechanics", si: "ද්‍රවයක ඝනත්වය (Hydrometer / Eureka Can)", en: "Density via Archimedes / Eureka Can" },
  { num: 11, id: "p11", uSi: "02. යාන්ත්‍ර විද්‍යාව", uEn: "02. Mechanics", si: "සාපේක්ෂ ඝනත්වය (Specific Gravity Bottle)", en: "Relative Density Using R.D. Bottle" },
  { num: 12, id: "p12", uSi: "02. යාන්ත්‍ර විද්‍යාව", uEn: "02. Mechanics", si: "හුක්ගේ නියමය සහ දඟර ස්ප්‍රින්ගයක නියතය (k)", en: "Hooke's Law & Spring Constant (k)", graph: { xLabel: "Extension e (m)", yLabel: "Load F (N)", rows: 6 } },
  { num: 13, id: "p13", uSi: "02. යාන්ත්‍ර විද්‍යාව", uEn: "02. Mechanics", si: "යං මාපාංකය (Young's Modulus) සෙවීම", en: "Young's Modulus of a Wire", graph: { xLabel: "Load M (kg)", yLabel: "Extension e (mm)", rows: 6 } },
  { num: 14, id: "p14", uSi: "02. යාන්ත්‍ර විද්‍යාව", uEn: "02. Mechanics", si: "සරල අවලම්බයෙන් ගුරුත්වජ ත්වරණය (g) සෙවීම", en: "Acceleration Due to Gravity (Simple Pendulum)", graph: { xLabel: "Length l (m)", yLabel: "T² (s²)", rows: 6 } },
  { num: 15, id: "p15", uSi: "02. යාන්ත්‍ර විද්‍යාව", uEn: "02. Mechanics", si: "සංයුක්ත අවලම්බයෙන් g සහ k සෙවීම", en: "Compound Pendulum (g & k)", graph: { xLabel: "Distance d (cm)", yLabel: "Period T (s)", rows: 7 } },
  { num: 16, id: "p16", uSi: "03. දෝලන සහ තරංග", uEn: "03. Oscillations & Waves", si: "සොනෝමීටරය — සංඛ්‍යාතයට එරෙහිව 1/l ප්‍රස්තාරය", en: "Sonometer: Frequency vs 1/l", graph: { xLabel: "1/l (m⁻¹)", yLabel: "f (Hz)", rows: 6 } },
  { num: 17, id: "p17", uSi: "03. දෝලන සහ තරංග", uEn: "03. Oscillations & Waves", si: "සොනෝමීටරය — සංඛ්‍යාතයට එරෙහිව √T ප්‍රස්තාරය", en: "Sonometer: Frequency vs √T", graph: { xLabel: "√T (N^0.5)", yLabel: "f (Hz)", rows: 6 } },
  { num: 18, id: "p18", uSi: "03. දෝලන සහ තරංග", uEn: "03. Oscillations & Waves", si: "අනුනාද වායු කඳ — වාතයේ ධ්වනි ප්‍රවේගය (v)", en: "Resonance Air Column & End Correction", graph: { xLabel: "1/f (s)", yLabel: "Length l (m)", rows: 6 } },
  { num: 19, id: "p19", uSi: "03. දෝලන සහ තරංග", uEn: "03. Oscillations & Waves", si: "ප්‍රිස්මයක අවම අපගමන කෝණය සහ වර්තනාංකය", en: "Minimum Deviation & Refractive Index of Prism", graph: { xLabel: "Incidence i (°)", yLabel: "Deviation d (°)", rows: 7 } },
  { num: 20, id: "p20", uSi: "03. දෝලන සහ තරංග", uEn: "03. Oscillations & Waves", si: "උත්තල කාචයක නාභිය දුර (1/u – 1/v ප්‍රස්තාරය)", en: "Focal Length of Convex Lens", graph: { xLabel: "1/u (cm⁻¹)", yLabel: "1/v (cm⁻¹)", rows: 6 } },
  { num: 21, id: "p21", uSi: "03. දෝලන සහ තරංග", uEn: "03. Oscillations & Waves", si: "අවතල කාචයක නාභිය දුර සෙවීම", en: "Focal Length of Concave Lens" },
  { num: 22, id: "p22", uSi: "03. දෝලන සහ තරංග", uEn: "03. Oscillations & Waves", si: "උත්තල දර්පණයක වක්‍රතා අරය / නාභිය දුර", en: "Focal Length of Convex Mirror" },
  { num: 23, id: "p23", uSi: "03. දෝලන සහ තරංග", uEn: "03. Oscillations & Waves", si: "සංචාරක අන්වීක්ෂයෙන් වීදුරු කුට්ටියක වර්තනාංකය", en: "Refractive Index by Real & Apparent Depth" },
  { num: 24, id: "p24", uSi: "04. තාප භෞතික විද්‍යාව", uEn: "04. Thermal Physics", si: "උෂ්ණත්වමානයක ස්ථාවර ලක්ෂ්‍ය ක්‍රමාංකනය", en: "Calibration of a Thermometer" },
  { num: 25, id: "p25", uSi: "04. තාප භෞතික විද්‍යාව", uEn: "04. Thermal Physics", si: "විශිෂ්ට තාප ධාරිතාව (මිශ්‍රණ ක්‍රමය)", en: "Specific Heat Capacity by Method of Mixtures" },
  { num: 26, id: "p26", uSi: "04. තාප භෞතික විද්‍යාව", uEn: "04. Thermal Physics", si: "ද්‍රවයක විශිෂ්ට තාප ධාරිතාව (සිසිලන වක්‍රය)", en: "Specific Heat Capacity by Cooling Curve", graph: { xLabel: "Time t (min)", yLabel: "Temp θ (°C)", rows: 8 } },
  { num: 27, id: "p27", uSi: "04. තාප භෞතික විද්‍යාව", uEn: "04. Thermal Physics", si: "අයිස් විලයනයේ විශිෂ්ට ගුප්ත තාපය", en: "Specific Latent Heat of Fusion of Ice" },
  { num: 28, id: "p28", uSi: "04. තාප භෞතික විද්‍යාව", uEn: "04. Thermal Physics", si: "වාෂ්පීකරණයේ විශිෂ්ට ගුප්ත තාපය", en: "Specific Latent Heat of Vaporization of Steam" },
  { num: 29, id: "p29", uSi: "04. තාප භෞතික විද්‍යාව", uEn: "04. Thermal Physics", si: "බොයිල්ගේ නියමය (P ට එරෙහිව 1/V ප්‍රස්තාරය)", en: "Boyle's Law Verification", graph: { xLabel: "1/V (cm⁻³)", yLabel: "Pressure P (kPa)", rows: 6 } },
  { num: 30, id: "p30", uSi: "04. තාප භෞතික විද්‍යාව", uEn: "04. Thermal Physics", si: "චාල්ස්ගේ නියමය / වායු තාප ප්‍රසාරණය", en: "Thermal Expansion of Air (Charles's Law)", graph: { xLabel: "Temp θ (°C)", yLabel: "Length l (cm)", rows: 6 } },
  { num: 31, id: "p31", uSi: "05. විද්‍යුතය සහ චුම්භකත්වය", uEn: "05. Electricity & Magnetism", si: "ඕම්ගේ නියමය — I ට එරෙහිව V ප්‍රස්තාරය", en: "Ohm's Law & V–I Graph", graph: { xLabel: "Current I (A)", yLabel: "Voltage V (V)", rows: 6 } },
  { num: 32, id: "p32", uSi: "05. විද්‍යුතය සහ චුම්භකත්වය", uEn: "05. Electricity & Magnetism", si: "කම්බියක ප්‍රතිරෝධකතාව (Resistivity) සෙවීම", en: "Resistivity of a Wire" },
  { num: 33, id: "p33", uSi: "05. විද්‍යුතය සහ චුම්භකත්වය", uEn: "05. Electricity & Magnetism", si: "මීටර් සේතුවෙන් නොදන්නා ප්‍රතිරෝධය (X)", en: "Unknown Resistance Using Metre Bridge" },
  { num: 34, id: "p34", uSi: "05. විද්‍යුතය සහ චුම්භකත්වය", uEn: "05. Electricity & Magnetism", si: "ප්‍රතිරෝධ ශ්‍රේණිගත සහ සමාන්තරගත සංයෝජන", en: "Series & Parallel Resistors" },
  { num: 35, id: "p35", uSi: "05. විද්‍යුතය සහ චුම්භකත්වය", uEn: "05. Electricity & Magnetism", si: "කෝෂයක අභ්‍යන්තර ප්‍රතිරෝධය (r) සෙවීම", en: "Internal Resistance of a Cell", graph: { xLabel: "Current I (A)", yLabel: "Terminal V (V)", rows: 6 } },
  { num: 36, id: "p36", uSi: "05. විද්‍යුතය සහ චුම්භකත්වය", uEn: "05. Electricity & Magnetism", si: "විභවමානයෙන් කෝෂ දෙකක වි.ගා.බ. සැසඳීම", en: "Comparing EMFs Using a Potentiometer" },
  { num: 37, id: "p37", uSi: "05. විද්‍යුතය සහ චුම්භකත්වය", uEn: "05. Electricity & Magnetism", si: "විභවමානයෙන් කුඩා විභව අන්තරයක් මැනීම", en: "Measuring Small P.D. via Potentiometer" },
  { num: 38, id: "p38", uSi: "05. විද්‍යුතය සහ චුම්භකත්වය", uEn: "05. Electricity & Magnetism", si: "තාප විද්‍යුත් යුග්මයක (Thermocouple) වි.ගා.බ.", en: "Thermocouple EMF vs Temperature", graph: { xLabel: "Temp Δθ (°C)", yLabel: "EMF E (mV)", rows: 6 } },
  { num: 39, id: "p39", uSi: "05. විද්‍යුතය සහ චුම්භකත්වය", uEn: "05. Electricity & Magnetism", si: "චුම්භක ක්ෂේත්‍ර රේඛා සහ උදාසීන ලක්ෂ්‍ය", en: "Magnetic Field Lines & Neutral Points" },
  { num: 40, id: "p40", uSi: "06. ඉලෙක්ට්‍රොනික විද්‍යාව", uEn: "06. Electronics", si: "PN සන්ධි ඩයෝඩයක I–V ලක්ෂණ වක්‍රය", en: "PN Junction Diode I–V Characteristics", graph: { xLabel: "Voltage V (V)", yLabel: "Current I (mA)", rows: 7 } },
  { num: 41, id: "p41", uSi: "06. ඉලෙක්ට්‍රොනික විද්‍යාව", uEn: "06. Electronics", si: "LDR හෝ Thermistor ප්‍රතිරෝධ වෙනස", en: "LDR / Thermistor Resistance Response" },
  { num: 42, id: "p42", uSi: "06. ඉලෙක්ට්‍රොනික විද්‍යාව", uEn: "06. Electronics", si: "තාර්කික ද්වාර (Logic Gates - AND, OR, NOT, NAND)", en: "Logic Gates Truth Table Verification" },
  { num: 43, id: "p43", uSi: "06. ඉලෙක්ට්‍රොනික විද්‍යාව", uEn: "06. Electronics", si: "Transistor Common-Emitter Switch ලක්ෂණ", en: "Transistor Switching Characteristics" }
];

REMAINING_41.forEach((item) => {
  PRACTICALS_43.push({
    num: item.num,
    id: item.id,
    unit: { si: item.uSi, en: item.uEn },
    name: { si: item.si, en: item.en },
    aim: {
      si: `${item.si} — NIE A/L භෞතික විද්‍යා නිර්දේශයට අනුව පරීක්ෂණය සිදු කර මිනුම් හා නිගමන ලබා ගැනීම.`,
      en: `${item.en} — perform the experiment and obtain accurate readings and conclusions per NIE A/L Physics.`
    },
    apparatus: {
      si: [
        `${item.si} සඳහා අවශ්‍ය ප්‍රධාන උපකරණ කට්ටලය`,
        "මිනුම් උපකරණ (Rule / Stopwatch / Meters)",
        "ආධාරක සහ සම්බන්ධක කම්බි"
      ],
      en: [
        `Primary apparatus set for ${item.en}`,
        "Measuring instruments (Rule / Timer / Meters)",
        "Stands and connecting leads"
      ]
    },
    guards: {
      si: [
        "සෑම මිනුම් උපකරණයකම කුඩාතම මිනුම (Least Count) සහ ශුන්‍ය දෝෂය පරීක්ෂා කරන්න.",
        "ප්‍රස්තාර ඇඳීමට පෙර සියලුම පාඨාංක SI ඒකක වලට හරවන්න."
      ],
      en: [
        "Check Least Count and Zero Error for every measuring instrument.",
        "Convert all readings into consistent SI units before plotting graphs."
      ]
    },
    procedure: {
      si: [
        "උපකරණ නිවැරදිව සකස් කර ආරම්භක පිහිටුම පරීක්ෂා කරන්න.",
        "ස්වායත්ත විචල්‍යය වෙනස් කරමින් පාඨාංක 6–8 ක් වගුවේ සටහන් කරන්න.",
        "ප්‍රස්තාරය ඇඳ අනුක්‍රමණය (Gradient) මඟින් අපේක්ෂිත භෞතික රාශිය ගණනය කරන්න."
      ],
      en: [
        "Set up the apparatus carefully and verify initial alignment.",
        "Vary the independent variable and record 6–8 observations in the table.",
        "Plot the graph and calculate the required physical quantity from the gradient."
      ]
    },
    graphConfig: item.graph || null
  });
});
   
