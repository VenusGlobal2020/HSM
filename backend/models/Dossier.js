import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema({
    village_area_thana: String,
    district: String,
    state: String,
    lat_long: String,
});

const otherDocumentsSchema = new mongoose.Schema({
    emailId: String,
    twitterId: String,
    creditDebitCard: String,
    rationCard: String,
    adharCard: String,
    passportNo: String,
    accountNumber: String,
    dlNumber: String,
    panNumber: String,
    voterCard: String,
    facebookId: String,
    armLicence: String,
    instagramId: String,
    otherId: String,
    documents_url : [String]
}, { _id: false });

const economicStatusSchema = new mongoose.Schema({
    incomeSourceDetail: String,
    currentStatusDetail: String,
    documents_url : [String]
}, { _id: false });

const last10YearsActivitySchema = new mongoose.Schema({
    residencePlace: String,
    workDone: String,
    companyOrPersonName: String,
    workplaceAddress: String,
    latLong: String,
    documents_url : [String]
}, { _id: false });

const relativesSchema = new mongoose.Schema({
    relation: String,
    name: String,
    fatherOrHusbandName_Mobile: String,
    address: String,
    latLong: String,
    img_url: String,    // new image---------
    documents_url : [String]
}, { _id: false });

const vehicleDetailSchema = new mongoose.Schema({
    vehicleType: String,
    registrationNumber: String,
    companyName: String,
    color: String,
    other: String,
    documents_url : [String]
}, { _id: false });

const jailPunishmentSchema = new mongoose.Schema({
    punishmentType: String,
    caseNumber: String,
    thanaDistrict: String,
    crimeDetail: String,
    crimeSection: String,
    punishmentDuration: String,
    documents_url : [String]
}, { _id: false });

const coAccusedSchema = new mongoose.Schema({
    caseNumber: String,
    thanaDistrict: String,
    coAccusedName_Mobile: String,
    fatherName_Mobile: String,
    address: String,
    latLong: String,
    img_url: String,     // new image---------
    documents_url : [String]
}, { _id: false });

const guarantorSchema = new mongoose.Schema({
    caseNumber: String,
    thanaDistrict: String,
    guarantorName_Mobile: String,
    fatherName_Mobile: String,
    address: String,
    img_url: String,          // new image---------
    documents_url : [String]
}, { _id: false });

const advocateSchema = new mongoose.Schema({
    caseNumber: String,
    thanaDistrict: String,
    advocateName_Mobile: String,
    fatherName_Mobile: String,
    address: String,
    documents_url : [String]
}, { _id: false });

const criminalHistorySchema = new mongoose.Schema({
    caseNumber: String,
    thana: String,
    district: String,
    section: String,
    crimeType: String,
    documents_url : [String]
}, { _id: false });


// ======================= MAIN FINAL SCHEMA =========================

const DossierSchema = new mongoose.Schema({

    hs_no: { type: String, required: true, unique: true },

    hs_id: { type: mongoose.Schema.Types.ObjectId, ref: "HS" },

    // निगरानी कर्ता जानकारी
    createdByOfficer:
    {
        name: String,
        pno: String,
        mobile: String,
        img_url: String,
    },

    // अपराधी बेसिक जानकारी
    criminalBasicInfo:
    {
        serialNumber: String,
        fatherOrHusbandName: String,
        newMobile: String,
        oldMobile: String,
    },

    // पता (स्थायी)
    permanentAddress: addressSchema,

    // पता (आस्थायी)
    // temporaryAddress: addressSchema,

    // अन्य प्रपत्र
    otherDocuments: otherDocumentsSchema,

    // आर्थिक श्रोतो एवं वर्तमान स्थिति
    economicStatus: economicStatusSchema,

    // पिछले 10 वर्षों का विवरण
    last10YearsActivities: [last10YearsActivitySchema],

    // सगे सम्बन्धी
    relatives: [relativesSchema],

    // वाहन विवरण
    vehicleDetails: [vehicleDetailSchema],

    // जेल / सजा विवरण
    jailPunishments: [jailPunishmentSchema],

    // सह अभियुक्त
    coAccusedDetails: [coAccusedSchema],

    // जमानतदार
    guarantors: [guarantorSchema],

    // अधिवक्ता
    advocates: [advocateSchema],

    // आपराधिक इतिहास
    criminalHistory: [criminalHistorySchema],

    created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // super_parent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // base_parent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

}, { timestamps: true });



export default mongoose.model("Dossier", DossierSchema);


