import { useState, useEffect } from "react";
import { Phone, Plus, Trash2, MessageCircle, Info } from "lucide-react";
import { toast } from "react-hot-toast";
import { api } from "../../utils/api";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { InputField } from "../../components/ui/Form";
import { EmptyState } from "../../components/ui/Feedback";

export default function NotifyNumbersPage() {
    const [numbers, setNumbers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const [phone, setPhone] = useState("");
    const [label, setLabel] = useState("");

    const fetchNumbers = async () => {
        setLoading(true);
        try {
            const { data } = await api.get("/notify-numbers");
            setNumbers(data.numbers || []);
        } catch {
            toast.error("नंबर लोड करने में विफल");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNumbers();
    }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!phone.trim()) {
            toast.error("कृपया फोन नंबर दर्ज करें");
            return;
        }
        setAdding(true);
        try {
            const { data } = await api.post("/notify-numbers", { phone: phone.trim(), label: label.trim() });
            setNumbers(data.numbers || []);
            setPhone("");
            setLabel("");
            toast.success("नंबर जोड़ा गया");
        } catch (err) {
            toast.error(err.response?.data?.message || "नंबर जोड़ने में विफल");
        } finally {
            setAdding(false);
        }
    };

    const handleRemove = async (numberToRemove) => {
        try {
            const { data } = await api.delete(`/notify-numbers/${encodeURIComponent(numberToRemove)}`);
            setNumbers(data.numbers || []);
            toast.success("नंबर हटाया गया");
        } catch {
            toast.error("नंबर हटाने में विफल");
        }
    };

    return (
        <div className="mx-auto max-w-3xl">
            <PageHeader
                icon={MessageCircle}
                title="WhatsApp सूचना नंबर"
                subtitle="जब भी किसी HS की स्थिति (जमानत/जेल) बदलें, इन नंबरों पर WhatsApp सूचना भेजी जाएगी"
            />

            <Card className="mb-6 flex items-start gap-3 border-l-4 border-l-info-500 p-4">
                <Info size={18} className="mt-0.5 shrink-0 text-info-500" />
                <p className="text-sm text-ink-600 dark:text-ink-300">
                    नंबर अंतरराष्ट्रीय फॉर्मेट में जोड़ें, जैसे <span className="case-tag">+919876543210</span>।
                    आप अधिकतम 20 नंबर जोड़ सकते हैं।
                </p>
            </Card>

            <Card className="mb-6 p-6">
                <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-[2fr_1.5fr_auto] sm:items-end">
                    <InputField
                        label="फोन नंबर"
                        icon={Phone}
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+919876543210"
                    />
                    <InputField
                        label="लेबल (वैकल्पिक)"
                        value={label}
                        onChange={(e) => setLabel(e.target.value)}
                        placeholder="जैसे SHO, कंट्रोल रूम"
                    />
                    <Button type="submit" icon={Plus} loading={adding} className="sm:w-auto">
                        जोड़ें
                    </Button>
                </form>
            </Card>

            <Card className="overflow-hidden">
                {loading ? (
                    <div className="flex justify-center py-12 text-ink-400">लोड हो रहा है...</div>
                ) : numbers.length === 0 ? (
                    <div className="p-6">
                        <EmptyState
                            icon={MessageCircle}
                            title="कोई नंबर कॉन्फ़िगर नहीं है"
                            description="ऊपर फॉर्म से नंबर जोड़ें ताकि स्थिति बदलने पर सूचना भेजी जा सके।"
                        />
                    </div>
                ) : (
                    <div className="divide-y divide-ink-200 dark:divide-ink-800">
                        {numbers.map((n) => (
                            <div key={n.phone} className="flex items-center justify-between gap-3 px-4 py-3.5">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-300">
                                        <Phone size={15} />
                                    </span>
                                    <div>
                                        <p className="case-tag text-sm font-semibold text-ink-900 dark:text-ink-100">{n.phone}</p>
                                        {n.label && <p className="text-xs text-ink-500 dark:text-ink-400">{n.label}</p>}
                                    </div>
                                </div>
                                <Button size="sm" variant="outline" icon={Trash2} onClick={() => handleRemove(n.phone)}>
                                    हटाएं
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </Card>
        </div>
    );
}
