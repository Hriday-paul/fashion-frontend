"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronRight, Search, X, Check, ChevronDown } from "lucide-react";
import { Control, Controller } from "react-hook-form";
import { ProductFormValues } from "../schema";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface BrandOption {
    id: string;
    name: string;
    order: number;
    categoryId: string;
    createdAt: string;
    updatedAt: string;
}

interface BrandSelectorProps {
    /** Brands array from API */
    brands: BrandOption[];
    /** react-hook-form control */
    control: Control<ProductFormValues>;
    /** If null, field is disabled and shows tooltip */
    selectedCategory: { id: string; name: string } | null;
    placeholder?: string;
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function BrandSelector({
    brands,
    control,
    selectedCategory,
    placeholder = "Select brand",
}: BrandSelectorProps) {
    const isDisabled = !selectedCategory;

    return (
        <Controller
            control={control}
            name={"brandId"}
            render={({ field, fieldState }) => (
                <Controller
                    control={control}
                    name={"customBrand"}
                    render={({ field: customField, fieldState: customState }) => {
                        const error = fieldState.error ?? customState.error;
                        return (
                            <div className="flex flex-col gap-1">
                                <BrandSelectorInner
                                    brands={brands}
                                    value={field.value}
                                    customBrand={customField.value ?? ""}
                                    onChange={(id) => {
                                        field.onChange(id);
                                        customField.onChange("");
                                    }}
                                    onCustomChange={(name) => {
                                        field.onChange("");
                                        customField.onChange(name);
                                    }}
                                    isDisabled={isDisabled}
                                    placeholder={placeholder}
                                />
                                {error && (
                                    <p className="text-sm text-destructive">{error.message}</p>
                                )}
                            </div>
                        );
                    }}
                />
            )}
        />
    );
}

// ─── Inner selector (handles open/close, search, modal) ──────────────────────

interface BrandSelectorInnerProps {
    brands: BrandOption[];
    value: string | undefined;
    customBrand: string;
    onChange: (id: string) => void;
    onCustomChange: (name: string) => void;
    isDisabled: boolean;
    placeholder: string;
}

const CUSTOM_BRAND_MAX = 50;

function BrandSelectorInner({
    brands,
    value,
    customBrand,
    onChange,
    onCustomChange,
    isDisabled,
    placeholder,
}: BrandSelectorInnerProps) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    // the brand typed in the "Can't find your brand?" row before it is applied
    const [customDraft, setCustomDraft] = useState("");
    const [showTooltip, setShowTooltip] = useState(false);
    const searchRef = useRef<HTMLInputElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);

    const selectedBrand = brands.find((s) => s.id === value);
    const usesCustom = !value && Boolean(customBrand);

    const filtered = search.trim()
        ? brands.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()))
        : brands;

    function openPanel() {
        if (isDisabled) return;
        setSearch("");
        setCustomDraft(customBrand);
        setOpen(true);
    }

    function handleCustomApply() {
        const name = (customDraft || search).trim();
        if (!name) return;
        onCustomChange(name);
        closePanel();
    }

    function closePanel() {
        setOpen(false);
        setSearch("");
    }

    function handleSelect(brand: BrandOption) {
        onChange(brand.id);
        closePanel();
    }

    // Focus search on open
    useEffect(() => {
        if (open) setTimeout(() => searchRef.current?.focus(), 80);
    }, [open]);

    // Close desktop dropdown on outside click
    useEffect(() => {
        if (!open) return;
        function handle(e: MouseEvent) {
            if (window.innerWidth < 768) return;
            if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
                closePanel();
            }
        }
        document.addEventListener("mousedown", handle);
        return () => document.removeEventListener("mousedown", handle);
    }, [open]);

    // ── Shared list content ──────────────────────────────────────────────────

    const listContent = (
        <>
        <div className="overflow-y-auto" style={{ maxHeight: "320px" }}>
            {filtered.length === 0 ? (
                <p className="text-base text-muted-foreground text-center py-10">
                    No brands found
                </p>
            ) : (
                filtered.map((brand) => {
                    const isSelected = value === brand.id;
                    return (
                        <div
                            key={brand.id}
                            onClick={() => handleSelect(brand)}
                            className={`flex items-center justify-between px-4 py-3.5 cursor-pointer hover:bg-muted/60 transition-colors border-b border-border/40 last:border-0 ${isSelected ? "bg-muted" : ""
                                }`}
                        >
                            <span className="text-base text-foreground">{brand.name}</span>
                            <div
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? "border-primary" : "border-muted-foreground/40"
                                    }`}
                            >
                                {isSelected && (
                                    <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                                )}
                            </div>
                        </div>
                    );
                })
            )}
        </div>

            {/* Custom brand, pinned below the scrolling list: the API reuses a brand with the same name, or creates it */}
            <div className={`shrink-0 px-4 py-3 border-t border-border ${usesCustom ? "bg-muted" : ""}`}>
                <span className="block mb-2 text-sm text-foreground">Can&apos;t find your brand?</span>
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        value={customDraft}
                        maxLength={CUSTOM_BRAND_MAX}
                        onChange={(e) => setCustomDraft(e.target.value)}
                        onKeyDown={(e) => {
                            // keep Enter from submitting the whole product form
                            if (e.key === "Enter") {
                                e.preventDefault();
                                handleCustomApply();
                            }
                        }}
                        placeholder={search.trim() || "Enter your brand"}
                        className="flex-1 min-w-0 bg-white border border-gray-200 focus:border-primary-black rounded px-2 py-2 text-base md:text-sm outline-none placeholder:text-muted-foreground"
                    />
                    <button
                        type="button"
                        onClick={handleCustomApply}
                        disabled={!(customDraft || search).trim()}
                        className="shrink-0 rounded bg-primary-black text-white text-sm px-3 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Use
                    </button>
                </div>
            </div>
        </>
    );

    const searchBar = (
        <div className="px-3 pt-3 pb-2 border-b border-border shrink-0">
            <div className="flex items-center gap-2 bg-white border border-gray-200 rounded px-2 py-1.5">
                <Search className="w-4 h-4 text-muted-foreground shrink-0" />
                <input
                    ref={searchRef}
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search brand..."
                    className="flex-1 bg-transparent text-base md:text-sm outline-none placeholder:text-muted-foreground"
                />
                {search && (
                    <button type="button" onClick={() => setSearch("")}>
                        <X className="w-4 h-4 text-muted-foreground" />
                    </button>
                )}
            </div>
        </div>
    );

    return (
        <div ref={wrapperRef} className="relative w-full">
            {/* Tooltip wrapper */}
            <div
                className="relative"
                onMouseEnter={() => isDisabled && setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
            >
                {/* Trigger button */}
                <button
                    type="button"
                    onClick={openPanel}
                    disabled={isDisabled}
                    className={`flex items-center justify-between w-full bg-white border border-gray-200 rounded focus-within:border-primary-black px-3 md:py-3 py-2 text-sm text-left focus:outline-none transition-opacity cursor-pointer ${isDisabled ? "opacity-80 bg-zinc-50 cursor-not-allowed" : ""
                        }`}
                >
                    <span className={selectedBrand || usesCustom ? "text-foreground" : "text-muted-foreground"}>
                        {selectedBrand ? selectedBrand.name : usesCustom ? customBrand : placeholder}
                    </span>
                    <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                </button>

                {/* Tooltip */}
                {isDisabled && showTooltip && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 pointer-events-none">
                        <div className="bg-foreground text-background text-xs rounded-md px-3 py-1.5 whitespace-nowrap shadow-lg">
                            Please select a category first
                        </div>
                        {/* Arrow */}
                        <div className="w-2 h-2 bg-foreground rotate-45 mx-auto -mt-1" />
                    </div>
                )}
            </div>

            {open && (
                <>
                    {/* ── MOBILE: centered modal ── */}
                    <div
                        className="md:hidden fixed inset-0 z-50 flex items-center justify-center p-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="absolute inset-0 bg-black/50" />
                        <div
                            className="relative w-full max-w-sm bg-background shadow-2xl flex flex-col overflow-hidden"
                            style={{ maxHeight: "80dvh" }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Modal header */}
                            <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
                                <div className="w-7" />
                                <span className="font-semibold text-base text-foreground">Brand</span>
                                <button
                                    type="button"
                                    onClick={closePanel}
                                    className="p-1 rounded hover:bg-muted transition-colors"
                                >
                                    <X className="w-5 h-5 text-muted-foreground" />
                                </button>
                            </div>
                            {searchBar}
                            {listContent}
                        </div>
                    </div>

                    {/* ── DESKTOP: dropdown ── */}
                    <div
                        ref={panelRef}
                        className="hidden md:flex md:flex-col absolute z-50 mt-1 w-full min-w-[200px] bg-background border border-border shadow-lg overflow-hidden"
                    >
                        {searchBar}
                        {listContent}
                    </div>
                </>
            )}
        </div>
    );
}