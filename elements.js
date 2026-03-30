///////////////////////////
// 1. Base Setup
///////////////////////////
const periodicElements = [
    "hydrogen","helium","lithium","beryllium","boron","carbon","nitrogen","oxygen",
    "fluorine","neon","sodium","magnesium","aluminum","silicon","phosphorus","sulfur",
    "chlorine","argon","potassium","calcium","scandium","titanium","vanadium","chromium",
    "manganese","iron","cobalt","nickel","copper","zinc","gallium","germanium","arsenic",
    "selenium","bromine","krypton","rubidium","strontium","yttrium","zirconium","niobium",
    "molybdenum","technetium","ruthenium","rhodium","palladium","silver","cadmium","indium",
    "tin","antimony","tellurium","iodine","xenon","cesium","barium","lanthanum","cerium",
    "praseodymium","neodymium","promethium","samarium","europium","gadolinium","terbium",
    "dysprosium","holmium","erbium","thulium","ytterbium","lutetium","hafnium","tantalum",
    "tungsten","rhenium","osmium","iridium","platinum","gold","mercury","thallium","lead",
    "bismuth","polonium","astatine","radon","francium","radium","actinium","thorium",
    "protactinium","uranium","neptunium","plutonium","americium","curium","berkelium",
    "californium","einsteinium","fermium","mendelevium","nobelium","lawrencium",
    "rutherfordium","dubnium","seaborgium","bohrium","hassium","meitnerium","darmstadtium",
    "roentgenium","copernicium","nihonium","flerovium","moscovium","livermorium",
    "tennessine","oganesson"
];

const atomicNumbers = {};
periodicElements.forEach((el,i)=>atomicNumbers[el]=i+1);

// Powders
const powderElements = [
    "lithium","sodium","potassium","rubidium","cesium","francium",
    "calcium","magnesium","strontium","barium","radium"
];

// Gases (except oganesson)
const gases = [
    "hydrogen","helium","nitrogen","oxygen","fluorine","neon",
    "chlorine","argon","krypton","xenon","radon"
];

// Liquids (forced)
const forcedLiquids = ["flerovium","copernicium","mercury"];

// Radioactive
const radioactiveElements = [
    "uranium","plutonium","radium","thorium","polonium","radon","flerovium","copernicium","francium"
];

///////////////////////////
// 2. Element Data Table
///////////////////////////
const elementData = {};
const knownData = {
    hydrogen: {state:"gas", melt:-259, boil:-253},
    helium: {state:"gas", melt:-272, boil:-269},
    lithium: {state:"solid", melt:180, boil:1342},
    beryllium: {state:"solid", melt:1287, boil:2470},
    boron: {state:"solid", melt:2076, boil:3927},
    carbon: {state:"solid", melt:3550, boil:4027},
    nitrogen: {state:"gas", melt:-210, boil:-196},
    oxygen: {state:"gas", melt:-218, boil:-183},
    fluorine: {state:"gas", melt:-220, boil:-188},
    neon: {state:"gas", melt:-248, boil:-246},
    sodium: {state:"solid", melt:98, boil:883},
    magnesium: {state:"solid", melt:650, boil:1090},
    aluminum: {state:"solid", melt:660, boil:2467},
    silicon: {state:"solid", melt:1410, boil:2355},
    phosphorus: {state:"solid", melt:44, boil:280},
    sulfur: {state:"solid", melt:115, boil:445},
    chlorine: {state:"gas", melt:-101, boil:-34},
    argon: {state:"gas", melt:-189, boil:-186},
    potassium: {state:"solid", melt:63, boil:759},
    calcium: {state:"solid", melt:842, boil:1484},
    iron: {state:"solid", melt:1538, boil:2862},
    copper: {state:"solid", melt:1085, boil:2562},
    silver: {state:"solid", melt:962, boil:2212},
    gold: {state:"solid", melt:1064, boil:2856},
    mercury: {state:"liquid", melt:-39, boil:357},
    flerovium: {state:"liquid", melt:70, boil:150},
    copernicium: {state:"liquid", melt:70, boil:170},
    francium: {state:"solid", melt:27, boil:677},
    radium: {state:"solid", melt:700, boil:1413},
    polonium: {state:"solid", melt:254, boil:962},
    radon: {state:"gas", melt:-71, boil:-61},
    oganesson: {state:"solid", melt:−50, boil:30} // placeholder values
};

// Fill elementData, placeholders for unknowns
periodicElements.forEach(name=>{
    if(knownData[name]) elementData[name]=knownData[name];
    else {
        let state = "solid";
        if(gases.includes(name)) state="gas";
        else if(forcedLiquids.includes(name)) state="liquid";
        let melt = state==="gas"? -200 : state==="liquid"? 0 : 300+Math.floor(Math.random()*1000);
        let boil = melt + (state==="gas"? 10 : 500+Math.floor(Math.random()*1500));
        elementData[name]={state:state,melt:melt,boil:boil};
    }
});

///////////////////////////
// 3. Generate Elements
///////////////////////////
const elements = {};

periodicElements.forEach(name=>{
    let data = elementData[name];
    let atomicNum = atomicNumbers[name];

    let state = data.state;
    let behavior = behaviors.WALL;
    let category = "solids";

    if(powderElements.includes(name)){
        state="solid";
        behavior=behaviors.POWDER;
        category="powders";
    } else if(state==="liquid" || forcedLiquids.includes(name)){
        state="liquid";
        behavior=behaviors.LIQUID;
        category="liquids";
    } else if(state==="gas"){
        behavior=behaviors.GAS;
        category="gases";
    }

    // Base element
    elements[name]={
        color:"#999999",
        state:state,
        behavior:behavior,
        category:category,
        density:1000,
        tempHigh:data.boil,
        stateHigh:(state==="solid"||state==="powder")?"molten_"+name:name+"_gas",
        tempLow:(state==="liquid"||state==="gas")?data.melt:0,
        stateLow:(state==="liquid"||state==="gas")?name+"_ice":name
    };

    // Molten versions (solids/powders)
    if((state==="solid"||state==="powder") && !gases.includes(name) && !forcedLiquids.includes(name)){
        elements["molten_"+name]={
            color:"#ff6600",
            state:"liquid",
            behavior:behaviors.LIQUID,
            category:"molten",
            density:900,
            tempLow:data.melt,
            stateLow:name,
            tempHigh:data.boil,
            stateHigh:name+"_gas"
        };
    }

    // Gas version (all elements)
    elements[name+"_gas"]={
        color:"#cccccc",
        state:"gas",
        behavior:behaviors.GAS,
        category:"gases",
        density:100,
        tempLow:data.boil,
        stateLow:(state==="solid"||state==="powder")?"molten_"+name:name
    };

    // Ice version (liquids + gases)
    if(state==="liquid"||state==="gas"){
        elements[name+"_ice"]={
            color:"#aaddff",
            state:"solid",
            behavior:behaviors.WALL,
            category:"ices",
            density:1100,
            tempHigh:data.melt,
            stateHigh:name
        };
    }

    // Stable radioactive ≤83
    if(radioactiveElements.includes(name) && atomicNum<=83){
        elements[name+"_stable"]={...elements[name]};
    }

    // Unstable radioactive ≥84 + Francium
    if(radioactiveElements.includes(name) && (atomicNum>=84 || name==="francium")){
        let instabilityChance = name==="francium"?0.2:atomicNum/1000;
        elements[name].tick=function(pixel){
            if(Math.random()<instabilityChance){
                createPixel("radiation",pixel.x,pixel.y);
                if(Math.random()<0.5) changePixel(pixel,"lead");
                else deletePixel(pixel.x,pixel.y);
            }
        };
    }

});
