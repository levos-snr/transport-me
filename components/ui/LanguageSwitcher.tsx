"use client";

import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";
import { useState, useEffect } from "react";
import { setLanguage, getLanguage, type Language } from "@/lib/i18n";

export function LanguageSwitcher() {
  const [lang, setLang] = useState<Language>(getLanguage());

  useEffect(() => {
    setLanguage(lang);
  }, [lang]);

  const toggleLanguage = () => {
    const newLang = lang === "en" ? "sw" : "en";
    setLang(newLang);
    setLanguage(newLang);
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      className="flex items-center gap-2"
    >
      <Globe className="h-4 w-4" />
      <span>{lang.toUpperCase()}</span>
    </Button>
  );
}

