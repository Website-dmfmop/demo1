import React from 'react';

const DECLARATION_TEXT = {
    en: 'I shall remain honest with the aims, objectives and programmes of Movement of Positivity and the Dr Dnyaneshwar Mulay Foundation that was started to spread the Mission of Movement of Positivity.',
    hi: 'मैं सकारात्मकता के आंदोलन (Movement of Positivity) तथा इसके मिशन को फैलाने के लिए स्थापित डॉ. ज्ञानेश्वर मुळे फाउंडेशन के लक्ष्यों, उद्देश्यों और कार्यक्रमों के प्रति ईमानदार रहूँगा/रहूँगी।'
};

/**
 * Reusable interactive self-declaration checkbox rendered above CAPTCHA/submit on public forms.
 */
const SelfDeclarationCheckbox = ({
    checked,
    onChange,
    language = 'en',
    id = 'self-declaration',
    className = '',
    accentClass = 'border-primary bg-primary/5',
    checkboxColorClass = 'text-primary accent-primary focus:ring-primary'
}) => {
    const lang = language === 'hi' ? 'hi' : 'en';

    return (
        <div className={className}>
            <p className="block text-sm font-bold text-gray-700 mb-2">
                {lang === 'hi' ? 'स्व-घोषणा' : 'Self-Declaration'} <span className="text-red-500">*</span>
            </p>
            <label
                htmlFor={id}
                className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-all select-none ${
                    checked
                        ? `${accentClass} shadow-sm`
                        : 'bg-gray-50/80 border-gray-200 hover:border-primary/50'
                }`}
            >
                <input
                    id={id}
                    type="checkbox"
                    required
                    checked={Boolean(checked)}
                    onChange={(e) => onChange(e.target.checked)}
                    className={`mt-1 h-5 w-5 rounded border-gray-300 focus:ring-2 cursor-pointer shrink-0 ${checkboxColorClass}`}
                />
                <span className="text-sm text-gray-700 leading-relaxed">
                    {DECLARATION_TEXT[lang]}
                </span>
            </label>
        </div>
    );
};

export default SelfDeclarationCheckbox;
