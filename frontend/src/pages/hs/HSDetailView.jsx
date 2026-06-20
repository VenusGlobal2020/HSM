import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Loader2, Edit, Plus, User, Zap, MapPin, DollarSign, Clock, Users, Car, Gavel, FileText,
    BadgeCheck, Briefcase, ChevronRight, Hash, History, CheckCircle, Calendar,
    FileCode, AlertCircle, Eye, EyeOff, X, Upload, Pencil, FolderOpen, ShieldCheck, ShieldAlert,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { api } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import ExportButton from '../../components/ExportButton';
import { DocumentsList } from '../../components/DocumentList';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { CaseTag } from '../../components/ui/Badge';
import { FullPageSpinner } from '../../components/ui/Feedback';

// --- Small presentational helpers ---

const DetailCard = ({ label, value, Icon = Hash }) => (
    <div className="flex items-start gap-3 rounded-xl border border-ink-200 bg-ink-50 p-3.5 dark:border-ink-800 dark:bg-ink-800/40">
        <Icon size={16} className="mt-0.5 shrink-0 text-accent-600 dark:text-accent-400" />
        <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">{label}</p>
            <p className="break-words text-sm font-medium text-ink-900 dark:text-ink-100">{value || 'उपलब्ध नहीं'}</p>
        </div>
    </div>
);

const SectionTitle = ({ title, Icon }) => (
    <h2 className="mt-10 mb-5 flex items-center gap-2.5 border-b border-ink-200 pb-3 font-display text-lg font-semibold text-ink-900 dark:border-ink-800 dark:text-ink-50">
        <Icon size={19} className="text-accent-600 dark:text-accent-400" /> {title}
    </h2>
);

const ArrayDataDisplay = ({ title, Icon, data, fieldMap }) => {
    if (!data || data.length === 0) {
        return (
            <div>
                <SectionTitle title={title} Icon={Icon} />
                <p className="italic text-ink-400">इस अनुभाग के लिए कोई विवरण दर्ज नहीं है।</p>
            </div>
        );
    }

    return (
        <div>
            <SectionTitle title={title} Icon={Icon} />
            <div className="space-y-4">
                {data.map((item, index) => (
                    <Card key={index} accent className="p-5">
                        <h4 className="mb-3 flex items-center justify-between font-semibold text-accent-700 dark:text-accent-300">
                            <span className="flex items-center gap-1.5">
                                <ChevronRight size={16} /> प्रविष्टि #{index + 1}
                            </span>
                            {item?.img_url && (
                                <a target="_blank" rel="noreferrer" href={item.img_url} className="h-16 w-16 overflow-hidden rounded-lg border border-ink-200 dark:border-ink-700">
                                    <img src={item.img_url} alt="" className="h-full w-full object-cover" />
                                </a>
                            )}
                        </h4>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {Object.entries(fieldMap).map(([key, label]) => (
                                <DetailCard key={key} label={label} value={item[key]} />
                            ))}
                        </div>
                        <DocumentsList documents={item.documents_url} />
                    </Card>
                ))}
            </div>
        </div>
    );
};

const FIELD_MAPS = {
    last10YearsActivities: {
        residencePlace: 'निवास स्थान', workDone: 'किया गया कार्य', companyOrPersonName: 'कंपनी/व्यक्ति का नाम',
        workplaceAddress: 'कार्यस्थल का पता', latLong: 'अक्षांश/देशांतर',
    },
    relatives: {
        relation: 'संबंध', name: 'नाम', fatherOrHusbandName_Mobile: 'पिता/पति का नाम और मोबाइल',
        address: 'पता', latLong: 'अक्षांश/देशांतर',
    },
    vehicleDetails: {
        vehicleType: 'वाहन का प्रकार', registrationNumber: 'पंजीकरण संख्या', companyName: 'कंपनी का नाम',
        color: 'रंग', other: 'अन्य विवरण',
    },
    jailPunishments: {
        punishmentType: 'सजा का प्रकार', caseNumber: 'मामला संख्या', thanaDistrict: 'थाना और जिला',
        crimeDetail: 'अपराध का विवरण', crimeSection: 'अपराध धारा', punishmentDuration: 'सजा की अवधि',
    },
    coAccusedDetails: {
        caseNumber: 'मामला संख्या', thanaDistrict: 'थाना और जिला', coAccusedName_Mobile: 'सह-अभियुक्त का नाम और मोबाइल',
        fatherName_Mobile: 'पिता का नाम और मोबाइल', address: 'पता', latLong: 'अक्षांश/देशांतर',
    },
    guarantors: {
        caseNumber: 'मामला संख्या', thanaDistrict: 'थाना और जिला', guarantorName_Mobile: 'जमानतदार का नाम और मोबाइल',
        fatherName_Mobile: 'पिता का नाम और मोबाइल', address: 'पता',
    },
    advocates: {
        caseNumber: 'मामला संख्या', thanaDistrict: 'थाना और जिला', advocateName_Mobile: 'अधिवक्ता का नाम और मोबाइल',
        fatherName_Mobile: 'पिता का नाम और मोबाइल', address: 'पता',
    },
    criminalHistory: {
        caseNumber: 'मामला संख्या', thana: 'थाना', district: 'जिला', section: 'धारा', crimeType: 'अपराध का प्रकार',
    },
};

const OTHER_DOC_LABELS = {
    adharCard: 'आधार कार्ड', panNumber: 'पैन नंबर', passportNo: 'पासपोर्ट संख्या', dlNumber: 'डीएल नंबर', voterCard: 'वोटर कार्ड',
    rationCard: 'राशन कार्ड', accountNumber: 'खाता संख्या', creditDebitCard: 'क्रेडिट/डेबिट कार्ड', armLicence: 'आर्म लाइसेंस',
    emailId: 'ईमेल आईडी', facebookId: 'फेसबुक आईडी', twitterId: 'ट्विटर आईडी', instagramId: 'इंस्टाग्राम आईडी', otherId: 'अन्य आईडी',
};

export default function HSDetailView({ viewOnly = false }) {
    const { user } = useAuth();
    const { id } = useParams();
    const navigate = useNavigate();

    const [isLoading, setIsLoading] = useState(true);
    const [hsRecord, setHsRecord] = useState(null);
    const [hsImg, setHsImg] = useState(null);
    const [dossierRecord, setDossierRecord] = useState(null);
    const [error, setError] = useState(null);

    const [openFaceModal, setOpenFaceModal] = useState(false);
    const [faceFile, setFaceFile] = useState(null);
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [savingFace, setSavingFace] = useState(false);
    const [statusUpdating, setStatusUpdating] = useState(false);

    const fetchDossierData = useCallback(async () => {
        if (!id) {
            setError('HS ID URL में गायब है।');
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const response = await api.get(`/hs/hs-detail-page/${id}`);
            const { hs, dossier, hs_img } = response.data;
            setHsRecord(hs);
            setDossierRecord(dossier);
            setHsImg(hs_img);
        } catch (err) {
            toast.error(err.message || 'डेटा प्राप्त करने में विफल।');
            setError('डेटा लोड करने में एक गंभीर त्रुटि हुई।');
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchDossierData();
    }, [fetchDossierData]);

    const handleChangeFace = async () => {
        if (!faceFile || !password) {
            toast.error('Image and password are required');
            return;
        }
        const formData = new FormData();
        formData.append('face', faceFile);
        formData.append('password', password);

        setSavingFace(true);
        try {
            const res = await api.put(`/HSFace/change-photo/${hsRecord._id}`, formData);
            toast.success('Face image updated successfully');
            setHsImg((prev) => ({ ...prev, image_url: res.data.image_url }));
            setOpenFaceModal(false);
            setFaceFile(null);
            setPassword('');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update image');
        } finally {
            setSavingFace(false);
        }
    };

    const handleAction = (type) => {
        if (type === 'ADD') navigate(`/hs/dossier/create-form/${id}/${hsRecord.hs_no}`);
        else if (type === 'EDIT' && dossierRecord) navigate(`/hs/dossier/update/${id}`);
    };

    const handleToggleStatus = async () => {
        const newStatus = hsRecord.status === 'in_prison' ? 'bailed' : 'in_prison';
        setStatusUpdating(true);
        try {
            const res = await api.patch(`/hs/status/${id}`, { status: newStatus });
            setHsRecord((prev) => ({ ...prev, status: newStatus }));

            const notified = res.data?.notified || [];
            const failed = notified.filter((n) => !n.success);

            if (notified.length === 0) {
                toast.success('स्थिति अपडेट हो गई। कोई WhatsApp नंबर कॉन्फ़िगर नहीं है।');
            } else if (failed.length === 0) {
                toast.success(`स्थिति अपडेट हो गई। ${notified.length} नंबर को WhatsApp सूचना भेजी गई।`);
            } else {
                toast.error(`स्थिति अपडेट हो गई, लेकिन ${failed.length}/${notified.length} नंबर पर WhatsApp सूचना विफल रही।`);
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'स्थिति अपडेट करने में विफल');
        } finally {
            setStatusUpdating(false);
        }
    };

    if (isLoading) return <FullPageSpinner label="डेटा लोड हो रहा है..." />;

    if (error || !hsRecord) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Card className="max-w-md border-t-4 border-t-danger-500 p-8 text-center">
                    <p className="text-xl font-bold text-danger-600">क्षमा करें</p>
                    <p className="mt-3 text-ink-600 dark:text-ink-300">{error || 'रिकॉर्ड नहीं मिला या अमान्य आईडी।'}</p>
                    <Button className="mt-5" onClick={() => navigate('/')}>होम पर वापस जाएं</Button>
                </Card>
            </div>
        );
    }

    const isDossierPresent = !!dossierRecord;
    const officerInfo = dossierRecord?.createdByOfficer || {};
    const basicInfo = dossierRecord?.criminalBasicInfo || {};
    const canEdit = !viewOnly && user.role !== 'super_admin';
    const isOwningThana = user.role === 'base_admin' && String(hsRecord.created_by?._id) === String(user.id);
    const isInPrison = hsRecord.status === 'in_prison';

    return (
        <div className="mx-auto max-w-6xl">
            {/* Header */}
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="flex items-center gap-2.5 font-display text-2xl font-semibold text-ink-900 dark:text-ink-50">
                        <FileText size={26} className="text-accent-600 dark:text-accent-400" /> डोजियर विवरण
                    </h1>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-ink-500 dark:text-ink-400">
                        HS नंबर: <CaseTag>{hsRecord.hs_no || 'N/A'}</CaseTag>
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                isInPrison
                                    ? 'bg-danger-500/10 text-danger-600 dark:text-red-300'
                                    : 'bg-success-500/10 text-success-600 dark:text-green-300'
                            }`}
                        >
                            {isInPrison ? <ShieldAlert size={13} /> : <ShieldCheck size={13} />}
                            {isInPrison ? 'जेल में (In Prison)' : 'जमानत पर (Bailed)'}
                        </span>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    {isOwningThana && (
                        <Button
                            variant={isInPrison ? 'secondary' : 'danger'}
                            icon={isInPrison ? ShieldCheck : ShieldAlert}
                            loading={statusUpdating}
                            onClick={handleToggleStatus}
                        >
                            {isInPrison ? 'जमानत पर चिह्नित करें' : 'जेल में चिह्नित करें'}
                        </Button>
                    )}
                    {canEdit && (
                        <Button
                            variant={isDossierPresent ? 'primary' : 'primary'}
                            icon={isDossierPresent ? Edit : Plus}
                            onClick={() => handleAction(isDossierPresent ? 'EDIT' : 'ADD')}
                        >
                            {isDossierPresent ? 'डोजियर संपादित करें' : 'डोजियर जोड़ें'}
                        </Button>
                    )}
                </div>
            </div>

            {/* Action toolbar */}
            {!viewOnly && (
                <div className="mb-6 flex flex-wrap gap-2.5">
                    {user.role !== 'view_admin' && isDossierPresent && (
                        <Button variant="secondary" icon={History} onClick={() => navigate(`/hs/dossier/history/${dossierRecord._id}`)}>
                            Updation History
                        </Button>
                    )}
                    {user.role === 'view_admin' && (
                        <Button variant="secondary" icon={CheckCircle} onClick={() => navigate(`/attendance/attendance-mark/${id}`)}>
                            Mark Nigrahni
                        </Button>
                    )}
                    <ExportButton hs_no={hsRecord.hs_no} />
                    <Button variant="secondary" icon={Calendar} onClick={() => navigate(`/hs/attendance/${id}`)}>
                        Attendance History
                    </Button>
                </div>
            )}

            {/* HS Record */}
            <Card className="p-6 sm:p-8">
                {hsImg?.image_url && (
                    <div className="mb-8 flex justify-center">
                        <div className="relative">
                            <div className="h-52 w-40 overflow-hidden rounded-xl border-4 border-accent-100 shadow-lg dark:border-accent-900/40 md:h-60 md:w-48">
                                <img src={hsImg.image_url} alt="अपराधी की फोटो" className="h-full w-full object-cover" loading="lazy" />
                            </div>
                            {!viewOnly && user.role === 'super_admin' && (
                                <button
                                    onClick={() => setOpenFaceModal(true)}
                                    className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-black/60 px-3 py-1 text-xs text-white hover:bg-black"
                                >
                                    <Pencil size={12} /> Change
                                </button>
                            )}
                            <div className="absolute -bottom-3 left-1/2 w-3/4 -translate-x-1/2 rounded-full bg-accent-600 px-4 py-1 text-center text-xs font-semibold text-white shadow-md">
                                अपराधी की फोटो
                            </div>
                        </div>
                    </div>
                )}

                <div className="mb-2">
                    <h2 className="mb-4 flex items-center gap-2 border-b border-accent-200 pb-2 text-lg font-semibold text-ink-800 dark:border-accent-900/40 dark:text-ink-100">
                        <User size={17} className="text-accent-600 dark:text-accent-400" /> व्यक्तिगत जानकारी
                    </h2>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <DetailCard label="अपराधी का नाम (HS)" value={hsRecord.name} Icon={User} />
                        <DetailCard label="HS नंबर" value={hsRecord.hs_no} Icon={Hash} />
                        <div className="md:col-span-2">
                            <DetailCard
                                label="पूरा पता"
                                value={`${hsRecord.address?.address || ''}, ${hsRecord.address?.district || ''}, ${hsRecord.address?.state || ''}`}
                                Icon={MapPin}
                            />
                        </div>
                    </div>
                </div>

                <div className="mb-2 mt-8">
                    <h2 className="mb-4 flex items-center gap-2 border-b border-accent-200 pb-2 text-lg font-semibold text-ink-800 dark:border-accent-900/40 dark:text-ink-100">
                        <Briefcase size={17} className="text-accent-600 dark:text-accent-400" /> प्रशासनिक जानकारी
                    </h2>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <DetailCard label="निर्मित तिथि" value={new Date(hsRecord.created_at).toLocaleDateString('hi-IN')} Icon={Clock} />
                        <DetailCard label="थाना" value={hsRecord.created_by?.name} Icon={BadgeCheck} />
                        <DetailCard label="चौकी" value={hsRecord.admin_id?.name} Icon={Briefcase} />
                    </div>
                </div>

                {hsRecord?.hs_document && (
                    <div className="mt-8 flex items-center justify-between rounded-xl border border-accent-200 bg-accent-50 p-4 dark:border-accent-900/40 dark:bg-accent-900/10">
                        <span className="flex items-center gap-2 font-medium text-ink-800 dark:text-ink-100">
                            <FileCode size={18} className="text-accent-600 dark:text-accent-400" /> HS दस्तावेज़
                        </span>
                        <a href={hsRecord.hs_document} target="_blank" rel="noreferrer">
                            <Button size="sm">देखें</Button>
                        </a>
                    </div>
                )}

                {hsRecord?.criminal && hsRecord.criminal.length > 0 && (
                    <div className="mt-8">
                        <h2 className="mb-4 flex items-center gap-2 border-b border-danger-200 pb-2 text-lg font-semibold text-ink-800 dark:border-danger-900/40 dark:text-ink-100">
                            <AlertCircle size={17} className="text-danger-600" /> आपराधिक विवरण
                        </h2>
                        <div className="space-y-3">
                            {hsRecord.criminal.map((crime, index) => (
                                <div key={index} className="rounded-lg border-l-4 border-danger-500 bg-danger-500/5 p-4">
                                    <div className="mb-2 flex items-center gap-2.5">
                                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-danger-500 text-xs font-bold text-white">{index + 1}</span>
                                        <h3 className="font-semibold text-ink-900 dark:text-ink-100">केस #{crime.case_no || 'N/A'}</h3>
                                    </div>
                                    <div className="ml-9 space-y-1.5 text-sm">
                                        <p><span className="font-medium text-ink-600 dark:text-ink-300">धारा: </span>{crime.dhara || 'N/A'}</p>
                                        {crime.remark && <p className="text-ink-700 dark:text-ink-200">{crime.remark}</p>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </Card>

            <hr className="my-10 border-dashed border-ink-300 dark:border-ink-700" />

            {isDossierPresent ? (
                <div>
                    <h3 className="mb-2 font-display text-2xl font-semibold text-ink-900 dark:text-ink-50">विस्तृत डोजियर जानकारी</h3>

                    <SectionTitle title="डोजियर बनाने वाला" Icon={BadgeCheck} />
                    <div className="grid items-center gap-5 rounded-xl border border-ink-200 bg-ink-50 p-4 dark:border-ink-800 dark:bg-ink-800/40 md:grid-cols-4">
                        <div className="flex justify-center md:col-span-1">
                            <img
                                src={officerInfo.img_url || 'https://placehold.co/150x150?text=Officer'}
                                alt="Officer"
                                className="h-32 w-32 rounded-full border-4 border-accent-200 object-cover shadow-md dark:border-accent-900/40"
                            />
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:col-span-3">
                            <DetailCard label="अधिकारी का नाम" value={officerInfo.name} Icon={User} />
                            <DetailCard label="पी.नंबर" value={officerInfo.pno} Icon={Hash} />
                            <DetailCard label="मोबाइल नंबर" value={officerInfo.mobile} Icon={Zap} />
                        </div>
                    </div>

                    <SectionTitle title="अपराधी की बुनियादी जानकारी" Icon={User} />
                    <div className="grid gap-4 md:grid-cols-4">
                        <DetailCard label="क्रम संख्या" value={basicInfo.serialNumber} Icon={Hash} />
                        <DetailCard label="पिता/पति का नाम" value={basicInfo.fatherOrHusbandName} Icon={User} />
                        <DetailCard label="नया मोबाइल" value={basicInfo.newMobile} Icon={Zap} />
                        <DetailCard label="पुराना मोबाइल" value={basicInfo.oldMobile} Icon={Zap} />
                    </div>

                    <SectionTitle title="स्थायी पता" Icon={MapPin} />
                    <div className="grid gap-4 md:grid-cols-4">
                        <DetailCard label="गाँव/क्षेत्र/थाना" value={dossierRecord.permanentAddress?.village_area_thana} Icon={MapPin} />
                        <DetailCard label="जिला" value={dossierRecord.permanentAddress?.district} Icon={MapPin} />
                        <DetailCard label="राज्य" value={dossierRecord.permanentAddress?.state} Icon={MapPin} />
                        <DetailCard label="अक्षांश/देशांतर" value={dossierRecord.permanentAddress?.lat_long} Icon={MapPin} />
                    </div>

                    <SectionTitle title="अन्य दस्तावेज़ और संपर्क" Icon={FolderOpen} />
                    <div className="grid gap-4 md:grid-cols-4">
                        {Object.entries(dossierRecord.otherDocuments || {}).map(([key, value]) => (
                            key !== 'documents_url' && <DetailCard key={key} label={OTHER_DOC_LABELS[key] || key} value={value} Icon={FileText} />
                        ))}
                    </div>
                    {dossierRecord.otherDocuments?.documents_url && <DocumentsList documents={dossierRecord.otherDocuments.documents_url} />}

                    <SectionTitle title="आर्थिक स्थिति" Icon={DollarSign} />
                    <div className="grid gap-4 md:grid-cols-2">
                        <DetailCard label="आय स्रोत का विवरण" value={dossierRecord.economicStatus?.incomeSourceDetail} Icon={DollarSign} />
                        <DetailCard label="वर्तमान स्थिति का विवरण" value={dossierRecord.economicStatus?.currentStatusDetail} Icon={Clock} />
                    </div>
                    <DocumentsList documents={dossierRecord.economicStatus?.documents_url} />

                    <ArrayDataDisplay title="पिछले 10 वर्षों की गतिविधियाँ" Icon={Clock} data={dossierRecord.last10YearsActivities} fieldMap={FIELD_MAPS.last10YearsActivities} />
                    <ArrayDataDisplay title="सगे सम्बन्धी" Icon={Users} data={dossierRecord.relatives} fieldMap={FIELD_MAPS.relatives} />
                    <ArrayDataDisplay title="वाहन विवरण" Icon={Car} data={dossierRecord.vehicleDetails} fieldMap={FIELD_MAPS.vehicleDetails} />
                    <ArrayDataDisplay title="जेल / सजा विवरण" Icon={Gavel} data={dossierRecord.jailPunishments} fieldMap={FIELD_MAPS.jailPunishments} />
                    <ArrayDataDisplay title="सह-अभियुक्त का विवरण" Icon={Zap} data={dossierRecord.coAccusedDetails} fieldMap={FIELD_MAPS.coAccusedDetails} />
                    <ArrayDataDisplay title="जमानतदार" Icon={FileText} data={dossierRecord.guarantors} fieldMap={FIELD_MAPS.guarantors} />
                    <ArrayDataDisplay title="अधिवक्ता" Icon={Briefcase} data={dossierRecord.advocates} fieldMap={FIELD_MAPS.advocates} />
                    <ArrayDataDisplay title="आपराधिक इतिहास" Icon={Gavel} data={dossierRecord.criminalHistory} fieldMap={FIELD_MAPS.criminalHistory} />
                </div>
            ) : (
                <Card className="border-2 border-danger-200 bg-danger-500/5 p-10 text-center dark:border-danger-900/40">
                    <h3 className="mb-3 text-xl font-bold text-danger-600">डोजियर उपलब्ध नहीं है</h3>
                    <p className="mb-6 text-ink-600 dark:text-ink-300">इस HS रिकॉर्ड के लिए कोई विस्तृत डोजियर जानकारी दर्ज नहीं की गई है।</p>
                    {canEdit && (
                        <Button icon={Plus} onClick={() => handleAction('ADD')}>
                            नया डोजियर जोड़ें
                        </Button>
                    )}
                </Card>
            )}

            {/* Face change modal */}
            <Modal open={openFaceModal} onClose={() => setOpenFaceModal(false)} title="Change HS Image" icon={Pencil}>
                <label className="mb-4 block">
                    <span className="text-sm font-medium text-ink-700 dark:text-ink-300">Upload new image *</span>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setFaceFile(e.target.files[0])}
                        className="mt-2 w-full rounded-lg border border-ink-300 p-2 text-sm dark:border-ink-700"
                    />
                </label>
                <label className="mb-2 block">
                    <span className="text-sm font-medium text-ink-700 dark:text-ink-300">Confirm your password *</span>
                    <div className="relative mt-2">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            className="w-full rounded-lg border border-ink-300 p-2 pr-10 text-sm dark:border-ink-700 dark:bg-ink-800"
                        />
                        <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400">
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                </label>
                <Button className="mt-4 w-full" icon={Upload} loading={savingFace} onClick={handleChangeFace}>
                    Update Photo
                </Button>
            </Modal>
        </div>
    );
}
