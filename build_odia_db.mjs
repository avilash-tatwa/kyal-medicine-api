import fs from "fs";
import { medicineDb } from "./src/data/medicines.js";

const brandMap = {
  "AMENTOCLAV": "ଆମେଣ୍ଟୋକ୍ଲାଭ", "AZINOLIX": "ଆଜିନୋଲିକ୍ସ", "CALCIRIX": "କାଲସିରିକ୍ସ",
  "COSTUSLS": "କୋଷ୍ଟସ୍ ଏଲଏସ୍", "COSTUS": "କୋଷ୍ଟସ୍", "CRINTUM": "କ୍ରିଣ୍ଟମ୍",
  "FLEZONAC": "ଫ୍ଲେଜୋନାକ୍", "LIXOMOL": "ଲିକ୍ସୋମଲ୍", "MECOCEFF": "ମେକୋସେଫ୍",
  "MYZOLIX": "ମାଇଜୋଲିକ୍ସ", "OFZORIX": "ଅଫଜୋରିକ୍ସ", "RAFDONAC": "ରାଫଡୋନାକ୍",
  "RENURON": "ରେନୁରନ୍", "ULZERO": "ଅଲଜିରୋ", "MOXYTRIP": "ମକ୍ସିଟ୍ରିପ୍",
  "TAZYSVIT": "ତାଜିସଭିଟ୍", "FEBRIKAST": "ଫେବ୍ରିକାଷ୍ଟ", "ETHIZONE": "ଏଥିଜୋନ୍",
  "CLINDALIX": "କ୍ଲିଣ୍ଡାଲିକ୍ସ", "EASYLITE": "ଇଜିଲାଇଟ୍", "HUMALIV": "ହ୍ୟୁମାଲିଭ୍",
  "KETOPRIME": "କିଟୋପ୍ରାଇମ୍", "LULIROSE": "ଲୁଲିରୋଜ୍", "RABZORAB": "ରାବଜୋରାବ୍",
  "TENDOSPEED": "ଟେଣ୍ଡୋସ୍ପିଡ୍", "TREXORIX": "ଟ୍ରେକ୍ସୋରିକ୍ସ", "UTILIX": "ୟୁଟିଲିକ୍ସ",
  "RIXIPRED": "ରିକ୍ସିପ୍ରେଡ୍", "GLUTACEFC": "ଗ୍ଲୁଟାସେଫ୍ ସି", "GLUTACEF": "ଗ୍ଲୁଟାସେଫ୍",
  "JUSTMET": "ଜଷ୍ଟମେଟ୍", "JUST MET": "ଜଷ୍ଟମେଟ୍", "TELMIROSE": "ଟେଲମିରୋଜ୍",
  "FLUTIPRIME": "ଫ୍ଲୁଟିପ୍ରାଇମ୍", "NAXIPRIME": "ନାକ୍ସିପ୍ରାଇମ୍", "FORMIPRIME": "ଫର୍ମିପ୍ରାଇମ୍",
  "LV-PRIME": "ଏଲଭି ପ୍ରାଇମ୍", "JOINTOLIX": "ଜଏଣ୍ଟୋଲିକ୍ସ", "FEBRIFER": "ଫେବ୍ରିଫର୍",
  "CANZYL": "କ୍ୟାନଜିଲ୍", "AFRID": "ଆଫ୍ରିଡ୍", "CANDILIX": "କ୍ୟାଣ୍ଡିଲିକ୍ସ",
  "HERBLESS": "ହର୍ବଲେସ୍", "PROGESNIC": "ପ୍ରୋଜେସନିକ୍"
};

const tokenMap = {
  "TABLETS": "ଟାବଲେଟ୍", "TABLET": "ଟାବଲେଟ୍", "TAB": "ଟାବଲେଟ୍",
  "CAPSULES": "କ୍ୟାପସୁଲ୍", "CAPSULE": "କ୍ୟାପସୁଲ୍", "SOFTGEL": "ସଫ୍ଟଜେଲ୍",
  "DRY": "ଡ୍ରାଇ", "SYRUPS": "ସିରପ୍", "SYRUP": "ସିରପ୍", "SYP": "ସିରପ୍",
  "SUSPENSIONS": "ସସପେନସନ୍", "SUSPENSION": "ସସପେନସନ୍",
  "DROPS": "ଡ୍ରପ୍ସ", "DROP": "ଡ୍ରପ୍ସ",
  "INJECTIBLES": "ଇଞ୍ଜେକସନ୍", "INJECTABLE": "ଇଞ୍ଜେକସନ୍", "INJECTIONS": "ଇଞ୍ଜେକସନ୍", "INJECTION": "ଇଞ୍ଜେକସନ୍", "INJ": "ଇଞ୍ଜେକସନ୍",
  "SACHETS": "ସାଚେଟ୍", "SACHET": "ସାଚେଟ୍", "RESPULES": "ରେସପ୍ୟୁଲ୍ସ",
  "INFUSIONS": "ଇନଫ୍ୟୁଜନ୍", "INFUSION": "ଇନଫ୍ୟୁଜନ୍", "GELS": "ଜେଲ୍", "GEL": "ଜେଲ୍",
  "CREAMS": "କ୍ରିମ୍", "CREAM": "କ୍ରିମ୍", "LOTIONS": "ଲୋସନ୍", "LOTION": "ଲୋସନ୍",
  "OINTMENTS": "ଅଏଣ୍ଟମେଣ୍ଟ", "OINTMENT": "ଅଏଣ୍ଟମେଣ୍ଟ", "SPRAYS": "ସ୍ପ୍ରେ", "SPRAY": "ସ୍ପ୍ରେ",
  "NASAL": "ନାଜାଲ୍", "EYE": "ଆଇ", "ROLL": "ରୋଲ୍", "ON": "ଅନ୍", "ONS": "ଅନ୍",
  "KIT": "କିଟ୍", "COMBIKITS": "କିଟ୍", "SOAPS": "ସୋପ୍", "SOAP": "ସୋପ୍",
  "SHAMPOOS": "ଶ୍ୟାମ୍ପୁ", "SHAMPOO": "ଶ୍ୟାମ୍ପୁ", "POWDERS": "ପାଉଡର୍", "POWDER": "ପାଉଡର୍",
  "DUSTING": "ଡଷ୍ଟିଂ", "FACE": "ଫେସ୍", "WASHES": "ୱାଶ୍", "WASH": "ୱାଶ୍", "FACEWASH": "ଫେସ୍ ୱାଶ୍",
  "INHALATION": "ଇନହେଲେସନ୍", "INHALERS": "ଇନହେଲର୍", "INHALER": "ଇନହେଲର୍",
  "MOUTH": "ମାଉଥ୍", "PAINTS": "ପେଣ୍ଟ", "PAINT": "ପେଣ୍ଟ", "SOLUTIONS": "ସଲ୍ୟୁସନ୍", "SOLUTION": "ସଲ୍ୟୁସନ୍",
  "GARGLES": "ଗାର୍ଗଲ୍", "GARGLE": "ଗାର୍ଗଲ୍", "VAGINAL": "ଭାଜାଇନାଲ୍", "ORAL": "ଓରାଲ୍",
  "UNDER": "ଅଣ୍ଡର୍", "SKIN": "ସ୍କିନ୍", "BRIGHTENING": "ବ୍ରାଇଟେନିଂ", "MEDICATED": "ମେଡିକେଟେଡ୍",
  "VITAMIN": "ଭିଟାମିନ୍", "COLD": "କୋଲ୍ଡ", "PRO": "ପ୍ରୋ", "PLUS": "ପ୍ଲସ୍", "FORTE": "ଫୋର୍ଟେ",
  "ULTRA": "ଅଲ୍ଟ୍ରା", "PRIME": "ପ୍ରାଇମ୍", "ADVANCE": "ଆଡଭାନ୍ସ", "MAX": "ମ୍ୟାକ୍ସ", "DUO": "ଡୁଓ",
  "SMART": "ସ୍ମାର୍ଟ", "RICH": "ରିଚ୍", "CCM": "ସିସିଏମ୍", "D3": "ଡି ଥ୍ରୀ", "DS": "ଡିଏସ୍", "CV": "ସିଭି",
  "SR": "ଏସଆର୍", "XL": "ଏକ୍ସଏଲ୍", "DSR": "ଡିଏସଆର୍", "HP": "ଏଚପି", "IT": "ଆଇଟି", "LB": "ଏଲବି",
  "BT": "ବିଟି", "TAZ": "ଟାଜ୍", "CZ": "ସିଜେଡ୍", "GM": "ଜିଏମ୍", "MG": "ଏମଜି", "ML": "ଏମଏଲ୍",
  "IV": "ଆଇଭି", "AQ": "ଏକ୍ୟୁ", "PG": "ପିଜି", "OK": "ଓକେ", "BC": "ବିସି", "LS": "ଏଲଏସ୍",
  "BD": "ବିଡି", "AZ": "ଏଜେଡ୍", "SG": "ଏସଜି", "MYO": "ମାୟୋ", "OZ": "ଓଜେଡ୍", "SP": "ଏସପି",
  "SPAS": "ସ୍ପାସ୍", "UTI": "ୟୁଟିଆଇ", "FEM": "ଫେମ୍", "AT": "ଏଟି", "AX": "ଏଏକ୍ସ", "SF": "ଏସଏଫ୍",
  "DX": "ଡିଏକ୍ସ", "OXY": "ଅକ୍ସି", "DHA": "ଡିଏଚଏ", "XT": "ଏକ୍ସଟି", "FCM": "ଏଫସିଏମ୍", "SN": "ଏସଏନ୍", "TF": "ଟିଏଫ୍",
  "A": "ଏ", "B": "ବି", "C": "ସି", "D": "ଡି", "E": "ଇ", "H": "ଏଚ୍", "M": "ଏମ୍", "N": "ଏନ୍",
  "O": "ଓ", "P": "ପି", "R": "ଆର୍", "S": "ଏସ୍", "V": "ଭି", "Z": "ଜେଡ୍"
};

function toOdia(name) {
  let s = name.toUpperCase().replace(/\./g, " ").replace(/[-]/g, " ");
  const sortedBrands = Object.keys(brandMap).sort((a, b) => b.length - a.length);
  for (const b of sortedBrands) {
    const cleanB = b.replace(/[-]/g, " ");
    if (s.startsWith(cleanB)) {
      s = brandMap[b] + s.slice(cleanB.length);
      break;
    }
  }
  return s.split(/\s+/).filter(Boolean).map(tok => tokenMap[tok] || tok).join(" ");
}

const odiaDb = medicineDb.map(item => ({
  ...item,
  "Odia Name": toOdia(item["Brand Name"]),
  "Odia Category": toOdia(item["Category"])
}));

fs.writeFileSync("./src/data/medicines_odia.js", `export const medicineDb = ${JSON.stringify(odiaDb, null, 2)};\n`, "utf8");
console.log(`Generated ${odiaDb.length} Odia medicines. Sample:`, odiaDb[10]);
