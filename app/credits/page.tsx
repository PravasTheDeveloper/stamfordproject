import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Mail, GraduationCap, Award } from 'lucide-react';

const DeveloperCard = ({ name, id, university, email, imagePath, role }: {
    name: string,
    id: string,
    university: string,
    email: string,
    imagePath: string,
    role: string
}) => (
    <div className="group relative bg-white dark:bg-slate-800 rounded-3xl overflow-hidden shadow-lg border border-slate-100 dark:border-slate-700 transition-all duration-500 hover:shadow-2xl hover:-translate-y-2">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        <div className="relative h-64 w-full overflow-hidden bg-slate-100 dark:bg-slate-700">
            <Image
                src={imagePath}
                alt={name}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-60" />
            <div className="absolute bottom-4 left-4 right-4">
                <span className="inline-block px-3 py-1 rounded-full bg-blue-600/90 text-white text-xs font-semibold tracking-wide backdrop-blur-sm shadow-sm">
                    {role}
                </span>
            </div>
        </div>

        <div className="relative p-6">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                {name}
            </h3>

            <div className="space-y-3 mt-4">
                <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-700/50 text-blue-500">
                        <Award size={18} />
                    </div>
                    <span className="font-medium">ID: {id}</span>
                </div>

                <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-700/50 text-purple-500">
                        <GraduationCap size={18} />
                    </div>
                    <span className="text-sm">{university}</span>
                </div>

                <a href={`mailto:${email}`} className="flex items-center gap-3 text-slate-600 dark:text-slate-300 group/link hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-700/50 text-emerald-500 group-hover/link:bg-blue-50 dark:group-hover/link:bg-blue-900/20 transition-colors">
                        <Mail size={18} />
                    </div>
                    <span className="text-sm font-medium truncate">{email}</span>
                </a>
            </div>
        </div>
    </div>
);

export default function CreditsPage() {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 font-sans">
            <div className="max-w-7xl mx-auto px-6 py-12">

                {/* Header */}
                <div className="mb-16 text-center relative">
                    <Link
                        href="/"
                        className="absolute left-0 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white dark:bg-slate-800 shadow-md border border-slate-100 dark:border-slate-700 text-slate-500 hover:text-blue-600 hover:scale-110 transition-all duration-300 group"
                    >
                        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    </Link>

                    <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 dark:from-blue-400 dark:via-purple-400 dark:to-indigo-400 mb-4">
                        Meet the Developers
                    </h1>
                    <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
                        The brilliant minds behind the Stamford Project sensor dashboard system.
                    </p>
                </div>

                {/* Developers Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    <DeveloperCard
                        name="Pravas Chandara Sarkar"
                        id="CSE 07508307"
                        university="Stamford University"
                        email="info.pravas.cmp@gmail.com"
                        imagePath="/person_one.jpg"
                        role="Lead Developer"
                    />

                    <DeveloperCard
                        name="Tarekul Hasan"
                        id="CSE 07508310"
                        university="Stamford University"
                        email="tarakab012@gmail.com"
                        imagePath="/person_two.jpeg"
                        role="Co-Developer"
                    />
                </div>

                {/* Footer */}
                <div className="mt-20 text-center">
                    <p className="text-slate-400 text-sm">
                        © {new Date().getFullYear()} Stamford Project. Built with Next.js & Firebase.
                    </p>
                </div>
            </div>
        </div>
    );
}
