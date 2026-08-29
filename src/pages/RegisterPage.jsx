import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Droplets, Shield, ArrowLeft, Upload, Clock, CheckCircle2 } from 'lucide-react'

const RegisterPage = () => {
    const [isSubmitted, setIsSubmitted] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = (e) => {
        e.preventDefault()
        setIsLoading(true)
        // Simulate API
        setTimeout(() => {
            setIsLoading(false)
            setIsSubmitted(true)
        }, 1500)
    }

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
                <div className="sm:mx-auto sm:w-full sm:max-w-md">
                    <div className="bg-white py-12 px-6 shadow-xl rounded-lg border border-slate-200 text-center animate-in zoom-in-95 duration-300">
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-amber-100 mb-6">
                            <Clock className="h-8 w-8 text-amber-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">Request Submitted</h2>
                        <p className="text-sm text-slate-600 mb-8 leading-relaxed">
                            Your access request has been securely transmitted to the Municipal Administrator.
                            <br /><br />
                            <span className="font-semibold text-slate-800">Status: Pending Approval</span>
                            <br />
                            Estimated Review Time: 24-48 Hours
                        </p>

                        <div className="bg-blue-50 p-4 rounded-md text-left mb-8 border border-blue-100">
                            <p className="text-xs text-blue-800 flex items-start gap-2">
                                <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                You will receive an official notification on your provided municipal email once approved.
                            </p>
                        </div>

                        <Link to="/" className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-slate-900 hover:bg-slate-800 transition-colors">
                            Return to Home
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="flex justify-center">
                    <div className="bg-blue-600 p-2 rounded-lg text-white shadow-lg">
                        <Droplets className="w-8 h-8" />
                    </div>
                </div>
                <h2 className="mt-6 text-center text-2xl font-bold text-slate-900 tracking-tight">
                    New Personnel Registration
                </h2>
                <p className="mt-1 text-center text-sm text-slate-600 font-medium uppercase tracking-wider">
                    Solapur Municipal Corporation
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-white py-8 px-4 shadow-xl shadow-slate-200/50 sm:rounded-lg sm:px-10 border border-slate-200">
                    <div className="mb-6 pb-6 border-b border-slate-100">
                        <Link to="/login" className="inline-flex items-center text-sm text-slate-500 hover:text-slate-800 transition-colors">
                            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Login
                        </Link>
                    </div>

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                            <div className="sm:col-span-6">
                                <label htmlFor="full-name" className="block text-sm font-semibold text-slate-700">Full Name</label>
                                <div className="mt-1">
                                    <input type="text" name="full-name" id="full-name" autoComplete="name" required className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                                </div>
                            </div>

                            <div className="sm:col-span-6">
                                <label htmlFor="email" className="block text-sm font-semibold text-slate-700">Official Email ID</label>
                                <div className="mt-1">
                                    <input type="email" name="email" id="email" autoComplete="email" required placeholder="name@solapurcorporation.gov.in" className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                                </div>
                                <p className="mt-1 text-xs text-slate-500">Must be a .gov.in domain</p>
                            </div>

                            <div className="sm:col-span-3">
                                <label htmlFor="department" className="block text-sm font-semibold text-slate-700">Department</label>
                                <div className="mt-1">
                                    <select id="department" name="department" className="block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                                        <option>Engineering (PH)</option>
                                        <option>Operations & Maintenance</option>
                                        <option>Urban Planning</option>
                                        <option>Administration</option>
                                    </select>
                                </div>
                            </div>

                            <div className="sm:col-span-3">
                                <label htmlFor="designation" className="block text-sm font-semibold text-slate-700">Designation</label>
                                <div className="mt-1">
                                    <input type="text" name="designation" id="designation" required className="appearance-none block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                                </div>
                            </div>

                            <div className="sm:col-span-6">
                                <label htmlFor="reason" className="block text-sm font-semibold text-slate-700">Reason for Access</label>
                                <div className="mt-1">
                                    <textarea id="reason" name="reason" rows={3} className="block w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm" placeholder="Briefly describe your role and need for system access..."></textarea>
                                </div>
                            </div>

                            <div className="sm:col-span-6">
                                <label className="block text-sm font-semibold text-slate-700">ID Verification</label>
                                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-md hover:border-slate-400 transition-colors cursor-pointer bg-slate-50">
                                    <div className="space-y-1 text-center">
                                        <Upload className="mx-auto h-12 w-12 text-slate-400" />
                                        <div className="flex text-sm text-slate-600">
                                            <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
                                                <span>Upload ID Card</span>
                                                <input id="file-upload" name="file-upload" type="file" className="sr-only" />
                                            </label>
                                            <p className="pl-1">or drag and drop</p>
                                        </div>
                                        <p className="text-xs text-slate-500">scan copy of Govt ID (PDF, JPG)</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <span className="flex items-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        Processing Request...
                                    </span>
                                ) : "Submit Access Request"}
                            </button>
                        </div>
                    </form>
                </div>

                <p className="mt-8 text-center text-xs text-slate-500 max-w-sm mx-auto flex items-start justify-center gap-2">
                    <Shield className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <span>Providing false information on this form is a violation of municipal conduct codes.</span>
                </p>
            </div>
        </div>
    )
}

export default RegisterPage
