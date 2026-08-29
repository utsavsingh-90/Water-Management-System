import { Link } from 'react-router-dom'
import { Droplets, ShieldCheck, ArrowRight, Server, Database, Activity, Cpu, Users, FileText, Lock, Radio, Sliders, MapPin, AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import pipelineBg from '../assets/pipeline-network.png'

const LandingPage = () => {
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const scrollToWorkflow = () => {
        const element = document.getElementById('operational-workflow');
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-800 selection:text-white overflow-x-hidden">
            {/* Navigation */}
            <nav className={`fixed w-[calc(100%-2rem)] left-4 right-4 top-4 rounded-xl transition-all duration-500 z-50 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm border border-slate-200' : 'bg-transparent border-transparent'
                }`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center gap-3">
                            <div className="bg-slate-900 text-white p-2 rounded-lg">
                                <Droplets className="w-5 h-5" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-black text-slate-900 tracking-tight leading-none">SOLAPUR MUNICIPAL</span>
                                <span className="text-[10px] font-bold text-slate-600 tracking-[0.2em] uppercase">Water Supply Dept</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-6">
                            <Link to="/login" className="inline-flex items-center justify-center px-6 py-2.5 text-xs font-bold text-white transition-all duration-300 bg-slate-900 rounded-lg hover:bg-slate-800 hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900">
                                Authorized Login <ArrowRight className="w-4 h-4 ml-2" />
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative min-h-[90vh] flex items-center pt-24 pb-12 overflow-hidden bg-[#F8FAFC]">
                {/* Subtle Engineering Background */}
                <div className="absolute inset-0 z-0">
                    <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <pattern id="grid-pattern" width="60" height="60" patternUnits="userSpaceOnUse">
                                <path d="M60 0L0 60" stroke="#0F172A" strokeWidth="0.5" strokeOpacity="0.08" fill="none" />
                                <path d="M0 0L60 60" stroke="#0F172A" strokeWidth="0.5" strokeOpacity="0.08" fill="none" />
                            </pattern>
                            <linearGradient id="fade-overlay" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#F8FAFC" stopOpacity="0" />
                                <stop offset="60%" stopColor="#F8FAFC" stopOpacity="0" />
                                <stop offset="100%" stopColor="#F8FAFC" stopOpacity="1" />
                            </linearGradient>
                        </defs>

                        {/* Base Grid - Increased Opacity for Visibility */}
                        <rect width="100%" height="100%" fill="url(#grid-pattern)" opacity="1.2" />

                        {/* Soft Ambient Spotlights (No distracting lines) */}
                        <circle cx="10%" cy="20%" r="300" fill="#3B82F6" fillOpacity="0.03" />
                        <circle cx="90%" cy="80%" r="400" fill="#0F172A" fillOpacity="0.02" />
                    </svg>

                    {/* Radial Softener */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#F8FAFC] via-transparent to-[#E0F2FE]/60"></div>

                    {/* Bottom Fade */}
                    <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#F8FAFC] to-transparent"></div>
                </div>

                <div className="relative z-10 w-full max-w-5xl mx-auto px-6 lg:px-8 text-center animate-in fade-in zoom-in-95 duration-1000">
                    <div className="inline-flex items-center gap-2 mb-8 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-[11px] font-bold uppercase tracking-widest shadow-sm">
                        <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
                        Official Government Infrastructure
                    </div>

                    <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold text-slate-900 tracking-tight mb-8 leading-tight">
                        Smart Water Pressure <br />
                        Management System
                    </h1>

                    <p className="text-2xl text-slate-500 mb-12 font-medium tracking-wide">
                        Municipal Water Command Platform
                    </p>

                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <button
                            onClick={scrollToWorkflow}
                            className="inline-flex items-center justify-center h-14 px-10 text-base font-bold text-white transition-all duration-300 bg-blue-600 rounded-lg hover:bg-blue-700 shadow-lg hover:shadow-blue-200 hover:-translate-y-1 focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
                        >
                            Operational Workflow
                        </button>
                    </div>
                </div>
            </section>

            {/* Operational Workflow Section */}
            <section id="operational-workflow" className="py-32 bg-white relative scroll-mt-20">
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="text-center mb-20">
                        <h2 className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-3">End-to-End Architecture</h2>
                        <h3 className="text-4xl font-bold text-slate-900">System Operational Workflow</h3>
                        <p className="mt-4 text-slate-500 max-w-2xl mx-auto text-lg">
                            A seamless integration of field hardware and central intelligence to maintain hydraulic stability.
                        </p>
                    </div>

                    {/* 5-Step Connected Flow */}
                    <div className="relative">
                        {/* Connecting Line (Desktop) */}
                        <div className="hidden lg:block absolute top-12 left-0 right-0 h-0.5 bg-slate-100 -z-10 bg-gradient-to-r from-transparent via-slate-200 to-transparent"></div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
                            {[
                                {
                                    icon: Radio,
                                    title: "Field Sensor Network",
                                    desc: "IoT sensors installed across pipelines collect pressure & flow data."
                                },
                                {
                                    icon: Server,
                                    title: "Real-Time Transmission",
                                    desc: "Secure encrypted data streaming to the municipal command center."
                                },
                                {
                                    icon: Cpu,
                                    title: "Intelligent Analysis",
                                    desc: "AI detects leaks, imbalances, anomalies, and abnormal demand."
                                },
                                {
                                    icon: Sliders,
                                    title: "Control & Alerts",
                                    desc: "Automated valve actuation and instant alerts to field teams."
                                },
                                {
                                    icon: MapPin,
                                    title: "Equitable Distribution",
                                    desc: "Balanced pressure delivery across all zones, including tail-end areas."
                                }
                            ].map((step, i) => (
                                <div key={i} className="group relative bg-white p-6 rounded-xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-blue-100 hover:-translate-y-2 transition-all duration-300">
                                    {/* Connectivity Node */}
                                    <div className="hidden lg:block absolute -top-[22px] left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-2 border-slate-200 rounded-full group-hover:border-blue-500 transition-colors z-10"></div>

                                    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-700 mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                                        <step.icon className="w-7 h-7" />
                                    </div>
                                    <h4 className="text-lg font-bold text-slate-900 mb-3 leading-tight group-hover:text-blue-700 transition-colors">{step.title}</h4>
                                    <p className="text-sm text-slate-500 leading-relaxed group-hover:text-slate-600">
                                        {step.desc}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Problem Statement / Strategic Context */}
            <section className="py-32 bg-slate-50 border-t border-slate-200 relative overflow-hidden">
                {/* Subtle Background Pattern */}
                <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#0f172a 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

                <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
                        {/* LEFT: Mission Storytelling */}
                        <div className="pt-4 animate-in fade-in slide-in-from-left duration-700 delay-100">
                            <div className="inline-flex items-center gap-2 mb-6 border-l-4 border-blue-600 pl-4 py-1">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em]">Department Mission</span>
                            </div>

                            <h2 className="text-4xl font-bold text-slate-900 mb-8 tracking-tight leading-tight">Why This System Exists</h2>

                            <div className="text-lg text-slate-600 space-y-6 leading-relaxed">
                                <p>
                                    For decades, limitations in infrastructure visibility have challenged the city's ability to maintain constant service levels. <strong className="text-slate-900 font-semibold">Non-Revenue Water (NRW) losses</strong> and <strong className="text-slate-900 font-semibold">reactive maintenance</strong> cycles have historically impacted efficiency.
                                </p>
                                <p>
                                    This platform represents a fundamental operational shift. By integrating real-time telemetry with automated controls, the corporation effectively transitions to a <strong className="text-blue-700 font-bold">proactive, data-driven governance model</strong>.
                                </p>
                                <p>
                                    Our core mandate is simple yet critical: to guarantee <strong className="text-slate-900 font-semibold">equitable water distribution</strong> across every municipal zone, ensuring reliability from the treatment plant to the tail-end consumer.
                                </p>
                            </div>
                        </div>

                        {/* RIGHT: Visual Mission Blocks */}
                        <div className="space-y-5 animate-in fade-in slide-in-from-right duration-700 delay-300">
                            {[
                                {
                                    title: "The Problem",
                                    desc: "Manual operations, prolonged leak detection times, and uneven pressure distribution have historically impacted service reliability and public trust.",
                                    icon: AlertCircle,
                                    bg: "bg-red-50",
                                    iconColor: "text-red-600",
                                    borderColor: "border-red-100"
                                },
                                {
                                    title: "The Shift",
                                    desc: "A transition from decentralized, reactive field responses to centralized, proactive, and data-driven infrastructure governance.",
                                    icon: RefreshCw,
                                    bg: "bg-blue-50",
                                    iconColor: "text-blue-600",
                                    borderColor: "border-blue-100"
                                },
                                {
                                    title: "The Outcome",
                                    desc: "Stabilized network pressure, significantly reduced water losses, and equitable access delivered to every zone, including tail-end areas.",
                                    icon: CheckCircle2,
                                    bg: "bg-green-50",
                                    iconColor: "text-green-600",
                                    borderColor: "border-green-100"
                                }
                            ].map((card, i) => (
                                <div key={i} className={`flex gap-5 p-6 bg-white rounded-xl border ${card.borderColor} shadow-sm hover:shadow-md transition-all duration-300 group`}>
                                    <div className={`shrink-0 w-12 h-12 ${card.bg} rounded-lg flex items-center justify-center ${card.iconColor} border border-white shadow-inner`}>
                                        <card.icon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-blue-800 transition-colors">{card.title}</h3>
                                        <p className="text-sm text-slate-600 leading-relaxed font-medium">
                                            {card.desc}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Security & Governance */}
            <section className="py-20 bg-slate-900 text-slate-300">
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                        <div>
                            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                                <ShieldCheck className="w-6 h-6 text-green-500" />
                                Security & Governance
                            </h2>
                            <p className="leading-relaxed mb-6 text-slate-400">
                                The Smart Water Pressure Management System adheres to strict municipal security standards.
                                Access is restricted to authorized personnel only, utilizing Role-Based Access Control (RBAC)
                                to ensure data integrity and operational safety.
                            </p>
                            <ul className="space-y-4">
                                <li className="flex items-center gap-3">
                                    <Lock className="w-4 h-4 text-blue-400" />
                                    <span className="text-sm">Multi-Factor Authentication Required</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <FileText className="w-4 h-4 text-blue-400" />
                                    <span className="text-sm">Immutable Digital Audit Logs</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <Server className="w-4 h-4 text-blue-400" />
                                    <span className="text-sm">Encrypted Data Transmission (AES-256)</span>
                                </li>
                            </ul>
                        </div>
                        <div className="bg-slate-800/50 p-8 rounded-2xl border border-slate-700">
                            <div className="text-center">
                                <h3 className="text-white font-bold mb-2">Restricted Access Portal</h3>
                                <p className="text-xs text-slate-500 mb-6 uppercase tracking-widest">Authorized Personnel Only</p>
                                <Link to="/login" className="inline-flex w-full items-center justify-center h-12 text-sm font-bold text-slate-900 transition-all duration-200 bg-white rounded-lg hover:bg-slate-100">
                                    Proceed to Login
                                </Link>
                                <p className="mt-4 text-[10px] text-slate-500">
                                    By logging in, you agree to the Acceptable Use Policy <br /> of Solapur Municipal Corporation.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-950 text-slate-500 py-12 border-t border-slate-900">
                <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center text-xs font-mono">
                    <p>© 2026 Solapur Municipal Corporation. All Rights Reserved.</p>
                    <p className="mt-4 md:mt-0">System Version 3.1.0 • Secure Connection</p>
                </div>
            </footer>
        </div>
    )
}

export default LandingPage
