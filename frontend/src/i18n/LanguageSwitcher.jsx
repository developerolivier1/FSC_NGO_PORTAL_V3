import React, { useContext } from 'react'
import { useLanguage } from './LanguageContext'

function LanguageSwitcher() {
    const { language, setLanguage } = useLanguage()

    const languages = [
        { code: 'en', name: 'English', flag: '🇺🇸' },
        { code: 'es', name: 'Español', flag: '🇪🇸' },
        { code: 'fr', name: 'Français', flag: '🇫🇷' }
    ]

    return (
        <div className="dropdown">
            <button 
                className="btn btn-link text-light dropdown-toggle" 
                type="button" 
                data-bs-toggle="dropdown"
            >
                {languages.find(l => l.code === language)?.flag} {language.toUpperCase()}
            </button>
            <ul className="dropdown-menu dropdown-menu-end">
                {languages.map(lang => (
                    <li key={lang.code}>
                        <button 
                            className={`dropdown-item ${language === lang.code ? 'active' : ''}`}
                            onClick={() => setLanguage(lang.code)}
                        >
                            <span className="me-2">{lang.flag}</span>
                            {lang.name}
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default LanguageSwitcher
