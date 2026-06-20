



import Dossier from '../models/Dossier.js'; // Adjust path
import HS from '../models/HS.js'; // Adjust path
import EditHistory from '../models/EditHistory.js'; // Adjust path
import puppeteer from 'puppeteer';

// --- HINDI LABEL MAPPING (Must be defined here for server-side rendering) ---
const HINDI_LABELS = {
    // Core Report Info
    report_title: 'अपराधी डोजियर रिपोर्ट',
    hs_no: 'HS संख्या',
    name: 'नाम',

    // HS Details (Page 1)
    section_hs_details: 'पृष्ठ 1:  HS विवरण',
    section_officer_details: 'अधिकारी विवरण',
    admin_id_chowki: 'व्यवस्थापक (चौकी/थाना)',
    created_by_thana: 'निगरानीकर्ता (थाना)',
    username: 'यूज़र नेम',
    role: 'पद',
    phone: 'फ़ोन',
    hs_criminal_section: 'HS आपराधिक प्रकरण',
    case_no: 'केस नंबर',
    dhara: 'धारा',
    remark: 'रिमार्क',


    // Address Sub-schema (Used in HS and Dossier)
    address: 'पता',
    village_area_thana: 'ग्राम/मोहल्ला/थाना',
    district: 'जिला',
    state: 'प्रदेश',
    lat_long: 'अक्षांश/देशांतर',

    // Dossier Details (Page 2)
    section_dossier_details: 'पृष्ठ 2: अपराधी डोजियर विवरण',
    createdByOfficer: 'निगरानीकर्ता अधिकारी जानकारी',
    pno: 'पी.एन.ओ.',
    mobile: 'मोबाइल',
    criminalBasicInfo: 'अपराधी मूल जानकारी',
    serialNumber: 'क्रम संख्या',
    fatherOrHusbandName: 'पिता/पति का नाम',
    newMobile: 'नया मोबाइल',
    oldMobile: 'पुराना मोबाइल',
    permanentAddress: 'स्थायी पता',
    otherDocuments: 'अन्य दस्तावेज़',
    emailId: 'ईमेल आईडी', twitterId: 'ट्विटर आईडी', creditDebitCard: 'क्रेडिट/डेबिट कार्ड', rationCard: 'राशन कार्ड',
    adharCard: 'आधार कार्ड', passportNo: 'पासपोर्ट संख्या', accountNumber: 'खाता संख्या', dlNumber: 'डीएल संख्या',
    panNumber: 'पैन संख्या', voterCard: 'मतदाता कार्ड', facebookId: 'फेसबुक आईडी', armLicence: 'शस्त्र लाइसेंस',
    instagramId: 'इंस्टाग्राम आईडी', otherId: 'अन्य आईडी',
    economicStatus: 'आर्थिक श्रोतो एवं वर्तमान स्थिति',
    incomeSourceDetail: 'आय स्रोत विवरण',
    currentStatusDetail: 'वर्तमान स्थिति विवरण',
    last10YearsActivities: 'पिछले 10 वर्षों की गतिविधियाँ', residencePlace: 'निवास स्थान', workDone: 'किया गया कार्य',
    companyOrPersonName: 'कंपनी या व्यक्ति का नाम', workplaceAddress: 'कार्यस्थल का पता',
    relatives: 'सगे सम्बन्धी', relation: 'रिश्ता', fatherOrHusbandName_Mobile: 'पिता/पति का नाम और मो. नं.',
    vehicleDetails: 'वाहन विवरण', vehicleType: 'वाहन का प्रकार', registrationNumber: 'पंजीकरण संख्या',
    companyName: 'कंपनी का नाम', color: 'रंग', other: 'अन्य',
    jailPunishments: 'जेल / सजा विवरण', punishmentType: 'सजा का प्रकार', caseNumber: 'मुक़दमा संख्या',
    thanaDistrict: 'थाना/जिला', crimeDetail: 'अपराध विवरण', crimeSection: 'अपराध धारा', punishmentDuration: 'सजा की अवधि',
    coAccusedDetails: 'सह अभियुक्त विवरण', coAccusedName_Mobile: 'सह-अभियुक्त का नाम व मो. नं.',
    guarantors: 'जमानतदार विवरण', guarantorName_Mobile: 'जमानतदार का नाम व मो. नं.',
    advocates: 'अधिवक्ता विवरण', advocateName_Mobile: 'अधिवक्ता का नाम व मो. नं.',
    criminalHistory: 'आपराधिक इतिहास', thana: 'थाना', section: 'धारा', crimeType: 'अपराध का प्रकार',

    // Edit History (Page 3)
    section_edit_history: 'पृष्ठ 3: संपादन इतिहास',
    edited_by: 'द्वारा संपादित',
    editor_details: 'संपादक का विवरण',
    live_image_url: 'लाइव छवि URL',
    changes: 'परिवर्तन',
    field: 'फ़ील्ड',
    action: 'कार्य',
    old_value: 'पुराना मान',
    new_value: 'नया मान',
    timestamp: 'समय',
    no_data: 'कोई डेटा उपलब्ध नहीं',
};

// Reusable Population Options
const userPopulateOptions = {
    path: 'userInfo',
    model: 'UserInfo',
    select: 'name phone -_id',
};

// -----------------------------------------------------------
// 🚨 NEW FIX 1: Utility function for translating schema paths
// -----------------------------------------------------------
const mapFieldPathToHindi = (fieldPath) => {
    if (!fieldPath) return HINDI_LABELS.field;

    // Split by '.' to handle nested objects (e.g., 'otherDocuments.passportNo')
    let parts = fieldPath.split('.');

    // Use a regex to capture array index and array field name (e.g., 'relatives[0].relation')
    let translatedParts = [];

    parts.forEach(part => {
        const arrayMatch = part.match(/(\w+)\[(\d+)\]/); // Matches 'relatives[0]'

        if (arrayMatch) {
            const fieldName = arrayMatch[1];
            const index = parseInt(arrayMatch[2]) + 1; // 0-based to 1-based index

            // Translate the list/array name (e.g., 'relatives' -> 'सगे सम्बन्धी')
            const translatedName = HINDI_LABELS[fieldName] || fieldName;

            translatedParts.push(`${translatedName} [${index}]`);

        } else if (HINDI_LABELS[part]) {
            // Translate direct fields (e.g., 'passportNo' -> 'पासपोर्ट संख्या')
            translatedParts.push(HINDI_LABELS[part]);
        } else {
            // If no translation found, use the original part
            translatedParts.push(part);
        }
    });

    // Join translated parts (using ' - ' for readability, or ' का ' if appropriate)
    return translatedParts.join(' > ');
};
// -----------------------------------------------------------


// -----------------------------------------------------------
// 1. DATA FETCHING FUNCTION (Internal)
// -----------------------------------------------------------

const fetchDossierData = async (hs_no) => {
    // ... (rest of fetchDossierData remains unchanged)
    // 1. Fetch Dossier and its associated HS data
    const dossier = await Dossier.findOne({ hs_no: hs_no })
        .select(`
    -__v
    -otherDocuments.documents_url
    -economicStatus.documents_url
    -last10YearsActivities.documents_url
    -relatives.documents_url
    -relatives.img_url
    -vehicleDetails.documents_url
    -jailPunishments.documents_url
    -coAccusedDetails.documents_url
    -coAccusedDetails.img_url
    -guarantors.documents_url
    -guarantors.img_url
    -advocates.documents_url
    -criminalHistory.documents_url
    -createdByOfficer.img_url
  `) // Keep _id temporarily to fetch EditHistory
        .populate({
            path: 'hs_id',
            model: 'HS',
            select: 'hs_no name address criminal admin_id created_by -_id',
            populate: [
                {
                    path: 'admin_id',
                    model: 'User',
                    select: 'username role -_id',
                    populate: userPopulateOptions,
                },
                {
                    path: 'created_by',
                    model: 'User',
                    select: 'username role -_id',
                    populate: userPopulateOptions,
                }
            ]
        })
        .lean();

    if (!dossier) {
        throw new Error("Dossier not found for this HS number.");
    }

    // 2. Fetch Edit History separately
    const editHistory = await EditHistory.find({ dossier_id: dossier._id })
        .select('-__v -dossier_id')
        .sort({ createdAt: -1 })
        .lean();

    // 3. Clean up the Dossier object before sending
    delete dossier._id;

    return { dossierData: dossier, editHistory: editHistory };
};


// -----------------------------------------------------------
// 2. HTML GENERATION FUNCTION (Puppeteer Template)
// -----------------------------------------------------------

const formatField = (labelKey, value) => {
    const label = HINDI_LABELS[labelKey] || labelKey;
    // CRITICAL FIX: Ensure safe rendering even if data is deep inside objects
    const displayValue = (value === undefined || value === null || value === '' || (typeof value === 'object' && Object.keys(value).length === 0)) ? HINDI_LABELS.no_data : value;
    return `
        <div class="field">
            <div class="label">${label}</div>
            <div class="value">${displayValue}</div>
        </div>
    `;
};

const renderAddress = (data, titleKey) => {
    const title = HINDI_LABELS[titleKey];
    return `
        <div class="address-box">
            <h3 class="subsection-title blue">${title}</h3>
            <div class="grid-4">
                ${formatField('village_area_thana', data?.village_area_thana || data?.address)}
                ${formatField('district', data?.district)}
                ${formatField('state', data?.state)}
                ${formatField('lat_long', data?.lat_long)}
            </div>
        </div>
    `;
};

// --- HS Criminal Section Renderer (NEW) ---
const renderHSCriminalSection = (criminalList = []) => {
    if (!criminalList.length) {
        return `
            <div class="list-section">
                <h3 class="subsection-title purple">${HINDI_LABELS.hs_criminal_section} (0)</h3>
                <p class="no-data-list">${HINDI_LABELS.no_data}</p>
            </div>
        `;
    }

    return `
        <div class="list-section">
            <h3 class="subsection-title purple">
                ${HINDI_LABELS.hs_criminal_section} (${criminalList.length})
            </h3>
            ${criminalList.map((item, index) => `
                <div class="list-item">
                    <p class="item-header">प्रकरण #${index + 1}</p>
                    <div class="grid-3">
                        ${formatField('case_no', item.case_no)}
                        ${formatField('dhara', item.dhara)}
                        ${formatField('remark', item.remark)}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
};


const renderUserDetailBox = (user, titleKey) => {
    const userInfo = user?.userInfo;
    return `
        <div class="user-detail-box">
            <p class="subsection-title green">${HINDI_LABELS[titleKey]}</p>
            <div class="grid-2">
                ${formatField('name', userInfo?.name)}
                ${formatField('username', user?.username)}
                ${formatField('role', user?.role)}
                ${formatField('phone', userInfo?.phone)}
            </div>
        </div>
    `;
};

// --- 🚨 NEW FIX 3: List Section to render ONLY if data exists (removed minRows logic) ---
const renderListSectionHTML = (list, titleKey, fieldsMap) => {
    const title = HINDI_LABELS[titleKey];
    const fieldsCount = Object.keys(fieldsMap).length;

    const actualList = list || [];
    const isListEmpty = actualList.length === 0;

    // CRITICAL CHANGE: If list is empty, return a single 'No Data' message, not empty rows.
    if (isListEmpty) {
        return `
            <div class="list-section">
                <h3 class="subsection-title purple">${title} (0)</h3>
                <p class="no-data-list">${HINDI_LABELS.no_data}</p>
            </div>
        `;
    }

    const renderItem = (item, index) => {
        const itemFieldsHTML = Object.entries(fieldsMap).map(([key, labelKey]) =>
            formatField(labelKey, item[key])
        ).join('');

        return `
            <div class="list-item">
                <p class="item-header">${`विवरण #${index + 1}`}</p>
                <div class="grid-${fieldsCount > 3 ? 3 : 2}">
                    ${itemFieldsHTML}
                </div>
            </div>
        `;
    };

    let listContentHTML = actualList.map((item, index) =>
        renderItem(item, index)
    ).join('');

    return `
        <div class="list-section">
            <h3 class="subsection-title purple">${title} (${actualList.length})</h3>
            ${listContentHTML}
        </div>
    `;
};


// --- FIX 4: Utility function to format complex history values (remains the same) ---
const formatHistoryValue = (value) => {
    if (value === undefined || value === null || value === '') {
        return HINDI_LABELS.no_data;
    }

    // If it's a primitive value (string, number, boolean), return it directly.
    if (typeof value !== 'object') {
        return String(value);
    }

    // If it's an array or object, format it into a readable list
    const keys = Object.keys(value);
    if (keys.length === 0) {
        return HINDI_LABELS.no_data;
    }

    // Attempt to format a simple key:value list, especially useful for deleted array items
    let formattedText = '<ul>';
    let isSimpleArray = Array.isArray(value);

    for (const key in value) {
        if (value.hasOwnProperty(key)) {
            const displayValue = value[key] !== undefined && value[key] !== null ? String(value[key]) : HINDI_LABELS.no_data;
            let label = isSimpleArray ? `[${parseInt(key) + 1}]` : HINDI_LABELS[key] || key;

            // Check if the key corresponds to a Hindi label from the map (for better readability)
            if (!isSimpleArray && HINDI_LABELS[key]) {
                label = HINDI_LABELS[key];
            } else if (isSimpleArray && typeof value[key] === 'object' && value[key] !== null) {
                // If it's an array of objects, just show a summary label for the item
                // Recursively call for nested object formatting
                const nestedContent = formatHistoryValue(value[key]).replace('<ul>', '').replace('</ul>', '');
                formattedText += `<li>**Item #${parseInt(key) + 1}**</li>${nestedContent}`;
                continue; // Skip the individual formatting below
            }

            formattedText += `<li>**${label}**: ${displayValue}</li>`;
        }
    }
    formattedText += '</ul>';

    return formattedText;
};


// const generateReportHTML = (data) => {
//     const { dossierData, editHistory } = data;
//     const hsData = dossierData.hs_id;
//     const hs_no = hsData?.hs_no || 'N/A';

//     // --- Page 2: Other Documents Mapping ---
//     // Ensure dossierData.otherDocuments exists before calling Object.keys
//     const otherDocsKeys = Object.keys(dossierData.otherDocuments || {}).filter(k => k !== '_id');
//     const otherDocsHTML = otherDocsKeys.map(key => formatField(key, dossierData.otherDocuments[key])).join('');

//     // --- Page 3: Edit History Table ---
//     const editHistoryTable = editHistory.length > 0 ?
//         `
//         <table class="edit-history-table">
//             <thead>
//                 <tr>
//                     <th>${HINDI_LABELS.field}</th>
//                     <th>${HINDI_LABELS.action}</th>
//                     <th>${HINDI_LABELS.old_value}</th>
//                     <th>${HINDI_LABELS.new_value}</th>
//                     <th>${HINDI_LABELS.timestamp}</th>
//                 </tr>
//             </thead>
//             <tbody>
//                 ${editHistory.map(history => `
//                     <tr>
//                         <td colspan="5" class="editor-row">
//                             <strong>${HINDI_LABELS.edited_by}: ${history.editor_details?.name || HINDI_LABELS.no_data}</strong> 
//                             (${HINDI_LABELS.pno}: ${history.editor_details?.pno || HINDI_LABELS.no_data})
//                         </td>
//                     </tr>
//                     ${history.changes.map(change => {
//                 // 🚨 FIX 2: Translate the schema field path to Hindi label
//                 const translatedField = mapFieldPathToHindi(change.field);

//                 // FIX 4: Use the formatting function for old_value and new_value
//                 const oldValueHTML = formatHistoryValue(change.old_value);
//                 const newValueHTML = formatHistoryValue(change.new_value);

//                 return `
//                         <tr>
//                             <td>${translatedField || HINDI_LABELS.no_data}</td>
//                             <td class="${change.action?.toLowerCase()}-action">${change.action || HINDI_LABELS.no_data}</td>
//                             <td>${oldValueHTML}</td>
//                             <td>${newValueHTML}</td>
//                             <td>${new Date(history.createdAt).toLocaleString('hi-IN')}</td>
//                         </tr>
//                     `;
//             }).join('')}
//                 `).join('')}
//             </tbody>
//         </table>
//         ` : `<p class="no-data">${HINDI_LABELS.no_data}</p>`;


//     return `
//     <!DOCTYPE html>
//     <html lang="hi">
//     <head>
//         <meta charset="UTF-8">
//         <title>${HINDI_LABELS.report_title} - ${hs_no}</title>
//         <style>
//             /* Global Print Styles */
//             body { font-family: 'Arial', sans-serif; margin: 0; padding: 20px; font-size: 14px; }
//             .report-container { max-width: 800px; margin: 0 auto; }
//             .header { text-align: center; border-bottom: 4px solid #cc0000; padding-bottom: 10px; margin-bottom: 20px; }
//             .header h1 { font-size: 28px; color: #cc0000; }
//             .header p { font-size: 16px; color: #333; }

//             /* Layout & Page Breaks */
//             .page-break { page-break-after: always; } 
//             .section { margin-top: 15px; padding-bottom: 10px; page-break-inside: avoid; }
//             .section-title { font-size: 22px; font-weight: bold; color: #cc0000; border-bottom: 2px solid #f0f0f0; padding-bottom: 5px; margin-bottom: 15px; }
//             .subsection-title { font-size: 18px; font-weight: bold; margin-bottom: 10px; border-bottom: 1px solid #ddd; padding-bottom: 3px; }
//             .blue { color: #1e40af; } .green { color: #047857; } .purple { color: #7e22ce; } .red { color: #b91c1c; }

//             /* Field Formatting (The Boxed Look) */
//             .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px; }
//             .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; }
//             .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; }
//             .field { border: 1px solid #ccc; padding: 5px 8px; min-height: 40px; }
//             .label { font-size: 10px; font-weight: bold; color: #666; display: block; margin-bottom: 2px; }
//             .value { font-size: 13px; color: #111; font-weight: 500; word-wrap: break-word; } /* Added word-wrap */
//             .no-data { font-style: italic; color: #999; }

//             /* Specific Section Styling */
//             .address-box, .list-item, .user-detail-box { border: 2px dashed #ccc; padding: 10px; margin-bottom: 15px; background-color: #f9f9f9; page-break-inside: avoid; }
//             .list-item { margin-top: 5px; border-style: solid; border-color: #e0e0e0; }
//             .item-header { font-weight: bold; border-bottom: 1px solid #eee; margin-bottom: 5px; }

//             /* 🚨 NEW FIX 3: Styling for empty lists */
//             .no-data-list { font-style: italic; color: #999; margin-left: 10px; padding: 10px; border: 1px dashed #f0f0f0; }

//             /* Edit History Table Styling */
//             .edit-history-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
//             .edit-history-table th, .edit-history-table td { border: 1px solid #ddd; padding: 8px; text-align: left; vertical-align: top; }
//             .edit-history-table th { background-color: #f2f2f2; font-weight: bold; }
//             .editor-row { background-color: #e0e0e0; font-weight: bold; text-align: center; }
//             .edit-action { color: blue; font-weight: bold; }
//             .add-action { color: green; font-weight: bold; }
//             .delete-action { color: red; font-weight: bold; }

//             /* FIX 4: Styling for formatted list values in edit history */
//             .edit-history-table ul { list-style: none; margin: 0; padding-left: 5px; }
//             .edit-history-table li { margin-bottom: 3px; border-bottom: 1px dotted #eee; }
//             .edit-history-table li:last-child { border-bottom: none; }

//         </style>
//     </head>
//     <body>
//         <div class="report-container">
//             <div class="header">
//                 <h1>${HINDI_LABELS.report_title}</h1>
//                 <p>${HINDI_LABELS.hs_no}: ${hs_no}</p>
//                 <p>HSM - History Sheeter Management</p>
//             </div>

//             <div class="section">
//                 <h2 class="section-title">${HINDI_LABELS.section_hs_details}</h2>
//                 <div class="grid-2">
//                     ${formatField('name', hsData?.name)}
//                     ${formatField('hs_no', hsData?.hs_no)}
//                 </div>

//                 ${hsData?.address ? renderAddress(hsData.address, 'address') : `<p class="no-data">${HINDI_LABELS.address}: ${HINDI_LABELS.no_data}</p>`}

//                 <h3 class="subsection-title red">${HINDI_LABELS.section_officer_details}</h3>
//                 <div class="grid-2">
//                     ${renderUserDetailBox(hsData?.admin_id, 'admin_id_chowki')}
//                     ${renderUserDetailBox(hsData?.created_by, 'created_by_thana')}
//                 </div>
//             </div>

//             <div class="page-break"></div>

//             <div class="section">
//                 <h2 class="section-title">${HINDI_LABELS.section_dossier_details}</h2>

//                 <div class="address-box">
//                     <h3 class="subsection-title blue">${HINDI_LABELS.createdByOfficer}</h3>
//                     <div class="grid-4">
//                         ${formatField('name', dossierData.createdByOfficer?.name)}
//                         ${formatField('pno', dossierData.createdByOfficer?.pno)}
//                         ${formatField('mobile', dossierData.createdByOfficer?.mobile)}
//                     </div>
//                 </div>

//                 <div class="address-box">
//                     <h3 class="subsection-title blue">${HINDI_LABELS.criminalBasicInfo}</h3>
//                     <div class="grid-4">
//                         ${formatField('serialNumber', dossierData.criminalBasicInfo?.serialNumber)}
//                         ${formatField('fatherOrHusbandName', dossierData.criminalBasicInfo?.fatherOrHusbandName)}
//                         ${formatField('newMobile', dossierData.criminalBasicInfo?.newMobile)}
//                         ${formatField('oldMobile', dossierData.criminalBasicInfo?.oldMobile)}
//                     </div>
//                 </div>

//                 ${dossierData.permanentAddress ? renderAddress(dossierData.permanentAddress, 'permanentAddress') : `<p class="no-data">${HINDI_LABELS.permanentAddress}: ${HINDI_LABELS.no_data}</p>`}

//                 <div class="address-box">
//                     <h3 class="subsection-title blue">${HINDI_LABELS.otherDocuments}</h3>
//                     <div class="grid-4">
//                         ${otherDocsHTML}
//                     </div>
//                 </div>

//                 <div class="address-box">
//                     <h3 class="subsection-title blue">${HINDI_LABELS.economicStatus}</h3>
//                     <div class="grid-2">
//                         ${formatField('incomeSourceDetail', dossierData.economicStatus?.incomeSourceDetail)}
//                         ${formatField('currentStatusDetail', dossierData.economicStatus?.currentStatusDetail)}
//                     </div>
//                 </div>

//                 ${renderListSectionHTML(dossierData.last10YearsActivities, 'last10YearsActivities', {
//         residencePlace: 'residencePlace', workDone: 'workDone', companyOrPersonName: 'companyOrPersonName',
//         workplaceAddress: 'workplaceAddress', latLong: 'latLong'
//     })}

//                 ${renderListSectionHTML(dossierData.relatives, 'relatives', {
//         relation: 'relation', name: 'name', fatherOrHusbandName_Mobile: 'fatherOrHusbandName_Mobile',
//         address: 'address', latLong: 'latLong'
//     })}

//                 ${renderListSectionHTML(dossierData.vehicleDetails, 'vehicleDetails', {
//         vehicleType: 'vehicleType', registrationNumber: 'registrationNumber', companyName: 'companyName',
//         color: 'color', other: 'other'
//     })}

//                 ${renderListSectionHTML(dossierData.jailPunishments, 'jailPunishments', {
//         punishmentType: 'punishmentType', caseNumber: 'caseNumber', thanaDistrict: 'thanaDistrict',
//         crimeDetail: 'crimeDetail', crimeSection: 'crimeSection', punishmentDuration: 'punishmentDuration'
//     })}

//                 ${renderListSectionHTML(dossierData.coAccusedDetails, 'coAccusedDetails', {
//         caseNumber: 'caseNumber', thanaDistrict: 'thanaDistrict', coAccusedName_Mobile: 'coAccusedName_Mobile',
//         fatherName_Mobile: 'fatherOrHusbandName_Mobile', address: 'address', latLong: 'latLong'
//     })}

//                 ${renderListSectionHTML(dossierData.guarantors, 'guarantors', {
//         caseNumber: 'caseNumber', thanaDistrict: 'thanaDistrict', guarantorName_Mobile: 'guarantorName_Mobile',
//         fatherName_Mobile: 'fatherOrHusbandName_Mobile', address: 'address'
//     })}

//                 ${renderListSectionHTML(dossierData.advocates, 'advocates', {
//         caseNumber: 'caseNumber', thanaDistrict: 'thanaDistrict', advocateName_Mobile: 'advocateName_Mobile',
//         fatherName_Mobile: 'fatherOrHusbandName_Mobile', address: 'address'
//     })}

//                 ${renderListSectionHTML(dossierData.criminalHistory, 'criminalHistory', {
//         caseNumber: 'caseNumber', thana: 'thana', district: 'district',
//         section: 'section', crimeType: 'crimeType'
//     })}
//             </div>

//             <div class="page-break"></div>

//             <div class="section">
//                 <h2 class="section-title">${HINDI_LABELS.section_edit_history}</h2>
//                 ${editHistoryTable}
//             </div>

//         </div>
//     </body>
//     </html>
//     `;
// };

// -----------------------------------------------------------
// 3. MAIN DOWNLOAD FUNCTION (Export) - फिक्स्ड (FIXED)
// -----------------------------------------------------------

// Update the generateReportHTML function's return statement
// Replace the existing <style> section with this updated version:

const generateReportHTML = (data) => {
    const { dossierData, editHistory } = data;
    const hsData = dossierData.hs_id;
    const hs_no = hsData?.hs_no || 'N/A';

    // ... (keep all existing data processing code) ...
    // --- Page 2: Other Documents Mapping ---
    // Ensure dossierData.otherDocuments exists before calling Object.keys
    const otherDocsKeys = Object.keys(dossierData.otherDocuments || {}).filter(k => k !== '_id');
    const otherDocsHTML = otherDocsKeys.map(key => formatField(key, dossierData.otherDocuments[key])).join('');

    // --- Page 3: Edit History Table ---
    const editHistoryTable = editHistory.length > 0 ?
        `
        <table class="edit-history-table">
            <thead>
                <tr>
                    <th>${HINDI_LABELS.field}</th>
                    <th>${HINDI_LABELS.action}</th>
                    <th>${HINDI_LABELS.old_value}</th>
                    <th>${HINDI_LABELS.new_value}</th>
                    <th>${HINDI_LABELS.timestamp}</th>
                </tr>
            </thead>
            <tbody>
                ${editHistory.map(history => `
                    <tr>
                        <td colspan="5" class="editor-row">
                            <strong>${HINDI_LABELS.edited_by}: ${history.editor_details?.name || HINDI_LABELS.no_data}</strong> 
                            (${HINDI_LABELS.pno}: ${history.editor_details?.pno || HINDI_LABELS.no_data})
                        </td>
                    </tr>
                    ${history.changes.map(change => {
            // 🚨 FIX 2: Translate the schema field path to Hindi label
            const translatedField = mapFieldPathToHindi(change.field);

            // FIX 4: Use the formatting function for old_value and new_value
            const oldValueHTML = formatHistoryValue(change.old_value);
            const newValueHTML = formatHistoryValue(change.new_value);

            return `
                        <tr>
                            <td>${translatedField || HINDI_LABELS.no_data}</td>
                            <td class="${change.action?.toLowerCase()}-action">${change.action || HINDI_LABELS.no_data}</td>
                            <td>${oldValueHTML}</td>
                            <td>${newValueHTML}</td>
                            <td>${new Date(history.createdAt).toLocaleString('hi-IN')}</td>
                        </tr>
                    `;
        }).join('')}
                `).join('')}
            </tbody>
        </table>
        ` : `<p class="no-data">${HINDI_LABELS.no_data}</p>`;


    return `
    <!DOCTYPE html>
    <html lang="hi">
    <head>
        <meta charset="UTF-8">
        <title>${HINDI_LABELS.report_title} - ${hs_no}</title>
        <style>
            /* Global Print Styles */
            body { 
                font-family: 'Arial', sans-serif; 
                margin: 0; 
                padding: 20px; 
                font-size: 14px; 
                position: relative;
            }

            /* Watermark Background */
            body::before {
                content: 'HSM';
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%) rotate(-45deg);
                font-size: 120px;
                font-weight: bold;
                color: rgba(204, 0, 0, 0.08);
                z-index: -1;
                white-space: nowrap;
                pointer-events: none;
            }

            .report-container { 
                max-width: 800px; 
                margin: 0 auto; 
                padding-bottom: 50px; /* Space for footer */
            }

            .header { 
                text-align: center; 
                border-bottom: 4px solid #cc0000; 
                padding-bottom: 10px; 
                margin-bottom: 20px; 
            }
            .header h1 { font-size: 28px; color: #cc0000; }
            .header p { font-size: 16px; color: #333; }

            /* Footer on every page */
            .page-footer {
                position: fixed;
                bottom: 0;
                left: 0;
                right: 0;
                height: 40px;
                background: linear-gradient(to right, #e8a13c, #de9610);
                color: white;
                text-align: center;
                padding: 10px 0;
                font-size: 12px;
                z-index: 1000;
            }

            .page-footer a {
                color: white;
                text-decoration: none;
                font-weight: bold;
            }

            .page-footer a:hover {
                text-decoration: underline;
            }

            /* Layout & Page Breaks */
            .page-break { page-break-after: always; } 
            .section { margin-top: 15px; padding-bottom: 10px; page-break-inside: avoid; }
            .section-title { 
                font-size: 22px; 
                font-weight: bold; 
                color: #cc0000; 
                border-bottom: 2px solid #f0f0f0; 
                padding-bottom: 5px; 
                margin-bottom: 15px; 
            }
            .subsection-title { 
                font-size: 18px; 
                font-weight: bold; 
                margin-bottom: 10px; 
                border-bottom: 1px solid #ddd; 
                padding-bottom: 3px; 
            }
            .blue { color: #1e40af; } 
            .green { color: #047857; } 
            .purple { color: #7e22ce; } 
            .red { color: #b91c1c; }

            /* Field Formatting (The Boxed Look) */
            .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 5px; }
            .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; }
            .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; }
            .field { border: 1px solid #ccc; padding: 5px 8px; min-height: 40px; }
            .label { font-size: 10px; font-weight: bold; color: #666; display: block; margin-bottom: 2px; }
            .value { font-size: 13px; color: #111; font-weight: 500; word-wrap: break-word; }
            .no-data { font-style: italic; color: #999; }

            /* Specific Section Styling - UPDATED: Removed dashed border, added subtle background */
            .address-box, .list-item, .user-detail-box { 
                border: 1px dashed #e0e0e0; 
                padding: 10px; 
                margin-bottom: 15px; 
                background-color: #fafafa; 
                page-break-inside: avoid; 
                position: relative;
            }

            .list-item { 
                margin-top: 5px; 
                border-style: solid; 
                border-color: #e0e0e0; 
            }
            .item-header { font-weight: bold; border-bottom: 1px solid #eee; margin-bottom: 5px; }

            .no-data-list { 
                font-style: italic; 
                color: #999; 
                margin-left: 10px; 
                padding: 10px; 
                border: 1px solid #f0f0f0; 
            }

            /* Edit History Table Styling */
            .edit-history-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
            .edit-history-table th, .edit-history-table td { 
                border: 1px solid #ddd; 
                padding: 8px; 
                text-align: left; 
                vertical-align: top; 
            }
            .edit-history-table th { background-color: #f2f2f2; font-weight: bold; }
            .editor-row { background-color: #e0e0e0; font-weight: bold; text-align: center; }
            .edit-action { color: blue; font-weight: bold; }
            .add-action { color: green; font-weight: bold; }
            .delete-action { color: red; font-weight: bold; }

            .edit-history-table ul { list-style: none; margin: 0; padding-left: 5px; }
            .edit-history-table li { margin-bottom: 3px; border-bottom: 1px dotted #eee; }
            .edit-history-table li:last-child { border-bottom: none; }

            /* Print-specific styles */
            @media print {
                body::before {
                    content: 'HSM';
                    position: fixed;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%) rotate(-45deg);
                    font-size: 120px;
                    font-weight: bold;
                    color: rgba(204, 0, 0, 0.08);
                    z-index: -1;
                }

                .page-footer {
                    position: fixed;
                    bottom: 0;
                }
            }
        </style>
    </head>
    <body>

        <div class="report-container">
            <div class="header">
                <h1>${HINDI_LABELS.report_title}</h1>
                <p>${HINDI_LABELS.hs_no}: ${hs_no}</p>
                <p>HSM - History Sheeter Management</p>
            </div>

            <div class="section">
                <h2 class="section-title">${HINDI_LABELS.section_hs_details}</h2>
                <div class="grid-2">
                    ${formatField('name', hsData?.name)}
                    ${formatField('hs_no', hsData?.hs_no)}
                </div>

                ${hsData?.address ? renderAddress(hsData.address, 'address') : `<p class="no-data">${HINDI_LABELS.address}: ${HINDI_LABELS.no_data}</p>`}

                <h3 class="subsection-title red">${HINDI_LABELS.section_officer_details}</h3>
                <div class="grid-2">
                    ${renderUserDetailBox(hsData?.admin_id, 'admin_id_chowki')}
                    ${renderUserDetailBox(hsData?.created_by, 'created_by_thana')}
                </div>
                
                ${renderHSCriminalSection(hsData?.criminal)}

            </div>

            <div class="page-break"></div>

            <div class="section">
                <h2 class="section-title">${HINDI_LABELS.section_dossier_details}</h2>

                <div class="address-box">
                    <h3 class="subsection-title blue">${HINDI_LABELS.createdByOfficer}</h3>
                    <div class="grid-4">
                        ${formatField('name', dossierData.createdByOfficer?.name)}
                        ${formatField('pno', dossierData.createdByOfficer?.pno)}
                        ${formatField('mobile', dossierData.createdByOfficer?.mobile)}
                    </div>
                </div>

                <div class="address-box">
                    <h3 class="subsection-title blue">${HINDI_LABELS.criminalBasicInfo}</h3>
                    <div class="grid-4">
                        ${formatField('serialNumber', dossierData.criminalBasicInfo?.serialNumber)}
                        ${formatField('fatherOrHusbandName', dossierData.criminalBasicInfo?.fatherOrHusbandName)}
                        ${formatField('newMobile', dossierData.criminalBasicInfo?.newMobile)}
                        ${formatField('oldMobile', dossierData.criminalBasicInfo?.oldMobile)}
                    </div>
                </div>

                ${dossierData.permanentAddress ? renderAddress(dossierData.permanentAddress, 'permanentAddress') : `<p class="no-data">${HINDI_LABELS.permanentAddress}: ${HINDI_LABELS.no_data}</p>`}

                <div class="address-box">
                    <h3 class="subsection-title blue">${HINDI_LABELS.otherDocuments}</h3>
                    <div class="grid-4">
                        ${otherDocsHTML}
                    </div>
                </div>

                <div class="address-box">
                    <h3 class="subsection-title blue">${HINDI_LABELS.economicStatus}</h3>
                    <div class="grid-2">
                        ${formatField('incomeSourceDetail', dossierData.economicStatus?.incomeSourceDetail)}
                        ${formatField('currentStatusDetail', dossierData.economicStatus?.currentStatusDetail)}
                    </div>
                </div>

                ${renderListSectionHTML(dossierData.last10YearsActivities, 'last10YearsActivities', {
        residencePlace: 'residencePlace', workDone: 'workDone', companyOrPersonName: 'companyOrPersonName',
        workplaceAddress: 'workplaceAddress', latLong: 'latLong'
    })}

                ${renderListSectionHTML(dossierData.relatives, 'relatives', {
        relation: 'relation', name: 'name', fatherOrHusbandName_Mobile: 'fatherOrHusbandName_Mobile',
        address: 'address', latLong: 'latLong'
    })}

                ${renderListSectionHTML(dossierData.vehicleDetails, 'vehicleDetails', {
        vehicleType: 'vehicleType', registrationNumber: 'registrationNumber', companyName: 'companyName',
        color: 'color', other: 'other'
    })}

                ${renderListSectionHTML(dossierData.jailPunishments, 'jailPunishments', {
        punishmentType: 'punishmentType', caseNumber: 'caseNumber', thanaDistrict: 'thanaDistrict',
        crimeDetail: 'crimeDetail', crimeSection: 'crimeSection', punishmentDuration: 'punishmentDuration'
    })}

                ${renderListSectionHTML(dossierData.coAccusedDetails, 'coAccusedDetails', {
        caseNumber: 'caseNumber', thanaDistrict: 'thanaDistrict', coAccusedName_Mobile: 'coAccusedName_Mobile',
        fatherName_Mobile: 'fatherOrHusbandName_Mobile', address: 'address', latLong: 'latLong'
    })}

                ${renderListSectionHTML(dossierData.guarantors, 'guarantors', {
        caseNumber: 'caseNumber', thanaDistrict: 'thanaDistrict', guarantorName_Mobile: 'guarantorName_Mobile',
        fatherName_Mobile: 'fatherOrHusbandName_Mobile', address: 'address'
    })}

                ${renderListSectionHTML(dossierData.advocates, 'advocates', {
        caseNumber: 'caseNumber', thanaDistrict: 'thanaDistrict', advocateName_Mobile: 'advocateName_Mobile',
        fatherName_Mobile: 'fatherOrHusbandName_Mobile', address: 'address'
    })}

                ${renderListSectionHTML(dossierData.criminalHistory, 'criminalHistory', {
        caseNumber: 'caseNumber', thana: 'thana', district: 'district',
        section: 'section', crimeType: 'crimeType'
    })}
            </div>

            <div class="page-break"></div>

            <div class="section">
                <h2 class="section-title">${HINDI_LABELS.section_edit_history}</h2>
                ${editHistoryTable}
            </div>

        </div>
        <!-- Footer on every page -->
        <div class="page-footer">
            Generated by HSM - History Sheeter Management
        </div>
    </body>
    </html>
    `;
};



export const downloadDossierReport = async (req, res) => {
    // ... (remains unchanged)
    const { hs_no } = req.params;

    let browser;
    try {
        // 1. Fetch data
        const data = await fetchDossierData(hs_no);

        // 2. Generate HTML Content
        const htmlContent = generateReportHTML(data);

        // 3. Launch Puppeteer and generate PDF (Enhanced Configuration)
        browser = await puppeteer.launch({
            headless: 'new', // New headless mode is more stable
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage', // Recommended for Linux/Docker environments
                '--lang=hi'
            ]
        });
        const page = await browser.newPage();

        // Wait until network activity is low
        await page.setContent(htmlContent, {
            waitUntil: ['load', 'domcontentloaded']
        });

        // The font-face block is correct for Devanagari font rendering
        await page.addStyleTag({
            content: ` 
    @font-face {
      font-family: 'NotoSansDevanagari';
      src: url('/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf');
    }
    body { font-family: 'NotoSansDevanagari', 'Arial', sans-serif !important; }
  `
        });


        const pdfBuffer = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' }
        });

        // 4. Send PDF to user
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Dossier_Report_${hs_no}.pdf`);
        return res.end(pdfBuffer);

    } catch (error) {
        console.error(`PDF generation failed for HS ${hs_no}:`, error.message);

        // ⭐ क्रिटिकल फिक्स: क्लाइंट को JSON के बजाय सादा पाठ (plain text) त्रुटि भेजें 
        res.status(500).setHeader('Content-Type', 'text/plain');
        res.send(`Server Error: PDF डाउनलोड विफल रहा। कृपया सर्वर लॉग की जाँच करें। (त्रुटि: ${error.message})`);

    } finally {
        if (browser) {
            // ⭐ फिक्स: ब्राउज़र को बंद करते समय भी त्रुटियों को संभालें
            await browser.close().catch(e => console.error("Error closing Puppeteer browser:", e));
        }
    }


}


