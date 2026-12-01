"use client"

import {
    BookOpen,
    ClipboardList,
    Microscope,
    BarChart3,
    Activity,
    Settings,
    Beaker,
    ShieldCheck,
    ArrowRight,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { useAuth } from "@/components/AuthProvider"
import { DashboardBanner } from "@/components/DashboardBanner"

export default function HomePage() {
    const { profile } = useAuth()
    const role = profile?.role?.toLowerCase() || ''

    // Bitácora and Calidad Visibility Rules
    const forbiddenBitacora = ['gerente_sucursal', 'gerente', 'director_operaciones', 'director_rh', 'mostrador', 'cajera', 'vendedor', 'director_compras']
    const showBitacora = !forbiddenBitacora.includes(role)
    const forbiddenCalidad = ['mostrador', 'cajera', 'vendedor', 'director_compras']
    const showCalidad = !forbiddenCalidad.includes(role)

    const showAnalisis = ['admin', 'gerente_calidad', 'coordinador', 'director_operaciones', 'director_compras', 'director_rh', 'gerente_sucursal', 'gerente'].includes(role)
    const showAuditorias = ['admin', 'gerente_calidad', 'coordinador', 'director_operaciones', 'director_compras', 'director_rh', 'gerente_sucursal', 'gerente'].includes(role)
    const showFTQFY = ['admin', 'gerente_calidad', 'coordinador', 'director_operaciones', 'director_compras', 'director_rh', 'preparador', 'gerente_sucursal', 'gerente'].includes(role)

    return (
        <div className="space-y-8 pb-12">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b pb-6">
                <div className="-mt-2">
                    <h2 className="text-xl font-bold text-blue-900 tracking-wide mb-1">
                        Plataforma de Control de Calidad GINEZ® (PCC-GINEZ®)
                    </h2>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
                        Módulos de Operación
                    </h1>
                </div>
            </div>

            {/* Dashboard Banner */}
            <DashboardBanner />

            {/* Modules Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* 1. Bitácora de Producción */}
                {showBitacora && (
                    <Link href="/bitacora" className="group block">
                        <Card className="h-full border-2 border-slate-200 dark:border-slate-800 rounded-[2.5rem] shadow-sm hover:shadow-md hover:border-blue-500/50 transition-all bg-[#FFFBF7] dark:bg-slate-900">
                            <CardContent className="p-8 flex flex-col items-start gap-4 h-full">
                                <div className="h-14 w-14 rounded-2xl bg-[#0e0c9b] flex items-center justify-center mb-2 shadow-blue-900/20 shadow-lg group-hover:scale-110 transition-transform">
                                    <ClipboardList className="h-7 w-7 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2 group-hover:text-blue-900 transition-colors">
                                        Bitácora de Producción
                                    </h3>
                                    <p className="text-slate-500 text-sm leading-relaxed mb-6">
                                        Registro en línea de actividades de producción, captura de parámetros y trazabilidad completa del proceso.
                                    </p>
                                </div>
                                <div className="mt-auto flex items-center text-blue-700 font-bold text-sm">
                                    Acceder al módulo <ArrowRight className="ml-2 h-4 w-4" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                )}

                {/* 2. Control de Calidad */}
                {showCalidad && (
                    <Link href="/calidad" className="group block">
                        <Card className="h-full border-2 border-slate-200 dark:border-slate-800 rounded-[2.5rem] shadow-sm hover:shadow-md hover:border-blue-500/50 transition-all bg-[#FFFBF7] dark:bg-slate-900">
                            <CardContent className="p-8 flex flex-col items-start gap-4 h-full relative">
                                <Badge className="absolute top-6 right-6 bg-slate-100 text-slate-500 border-none px-3 font-bold rounded-full">
                                    ESTÁNDARES
                                </Badge>
                                <div className="h-14 w-14 rounded-2xl bg-[#0e0c9b] flex items-center justify-center mb-2 shadow-blue-900/20 shadow-lg group-hover:scale-110 transition-transform">
                                    <Microscope className="h-7 w-7 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2 group-hover:text-blue-900 transition-colors">
                                        Control de Calidad
                                    </h3>
                                    <p className="text-slate-500 text-sm leading-relaxed mb-6">
                                        Gestión integral: Historial de mediciones, cumplimiento de estándares y control de No Conformidades (NCR).
                                    </p>
                                </div>
                                <div className="mt-auto flex items-center text-blue-700 font-bold text-sm">
                                    Acceder al tablero <ArrowRight className="ml-2 h-4 w-4" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                )}

                {/* 3. Análisis de Operación */}
                {showAnalisis && (
                    <Link href="/reportes" className="group block">
                        <Card className="h-full border-2 border-slate-200 dark:border-slate-800 rounded-[2.5rem] shadow-sm hover:shadow-md hover:border-blue-500/50 transition-all bg-[#FFFBF7] dark:bg-slate-900">
                            <CardContent className="p-8 flex flex-col items-start gap-4 h-full">
                                <div className="h-14 w-14 rounded-2xl bg-[#0e0c9b] flex items-center justify-center mb-2 shadow-blue-900/20 shadow-lg group-hover:scale-110 transition-transform">
                                    <BarChart3 className="h-7 w-7 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2 group-hover:text-blue-900 transition-colors">
                                        Análisis de Operación
                                    </h3>
                                    <p className="text-slate-500 text-sm leading-relaxed mb-6">
                                        Análisis comercial de volúmenes, KPIs de producción por familia y período, tendencias e informes gerenciales.
                                    </p>
                                </div>
                                <div className="mt-auto flex items-center text-blue-700 font-bold text-sm">
                                    Ver análisis <ArrowRight className="ml-2 h-4 w-4" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                )}

                {/* 4. Control de Calidad FTQ/FY */}
                {showFTQFY && (
                    <Link href="/reportes/fy" className="group block">
                        <Card className="h-full border-2 border-slate-200 dark:border-slate-800 rounded-[2.5rem] shadow-sm hover:shadow-md hover:border-blue-500/50 transition-all bg-[#FFFBF7] dark:bg-slate-900">
                            <CardContent className="p-8 flex flex-col items-start gap-4 h-full">
                                <div className="h-14 w-14 rounded-2xl bg-[#0e0c9b] flex items-center justify-center mb-2 shadow-blue-900/20 shadow-lg group-hover:scale-110 transition-transform">
                                    <Activity className="h-7 w-7 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2 group-hover:text-blue-900 transition-colors">
                                        Control de Calidad (FTQ/FY)
                                    </h3>
                                    <p className="text-slate-500 text-sm leading-relaxed mb-6">
                                        Indicadores FTQ y Final Yield por producto y sucursal, Pareto de no conformidades y cumplimiento de estándares.
                                    </p>
                                </div>
                                <div className="mt-auto flex items-center text-blue-700 font-bold text-sm">
                                    Ver tablero FTQ/FY <ArrowRight className="ml-2 h-4 w-4" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                )}

                {/* 5. Auditorías Presenciales */}
                {showAuditorias && (
                    <Link href="/auditorias" className="group block">
                        <Card className="h-full border-2 border-slate-200 dark:border-slate-800 rounded-[2.5rem] shadow-sm hover:shadow-md hover:border-blue-500/50 transition-all bg-[#FFFBF7] dark:bg-slate-900">
                            <CardContent className="p-8 flex flex-col items-start gap-4 h-full">
                                <div className="h-14 w-14 rounded-2xl bg-[#0e0c9b] flex items-center justify-center mb-2 shadow-blue-900/20 shadow-lg group-hover:scale-110 transition-transform">
                                    <ShieldCheck className="h-7 w-7 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2 group-hover:text-blue-900 transition-colors">
                                        Auditorías Presenciales
                                    </h3>
                                    <p className="text-slate-500 text-sm leading-relaxed mb-6">
                                        Verificación en sitio de las mediciones del operador, detección de discrepancias y reporte de confiabilidad por sucursal.
                                    </p>
                                </div>
                                <div className="mt-auto flex items-center text-blue-700 font-bold text-sm">
                                    Ver auditorías <ArrowRight className="ml-2 h-4 w-4" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                )}

                {/* 6. Catálogo */}
                <Link href="/catalog" className="group block">
                    <Card className="h-full border-2 border-slate-200 dark:border-slate-800 rounded-[2.5rem] shadow-sm hover:shadow-md hover:border-blue-500/50 transition-all bg-[#FFFBF7] dark:bg-slate-900">
                        <CardContent className="p-8 flex flex-col items-start gap-4 h-full relative">
                            <Badge className="absolute top-6 right-6 bg-blue-100 text-blue-700 hover:bg-blue-200 border-none px-3 font-bold rounded-full">
                                ACTIVO
                            </Badge>
                            <div className="h-14 w-14 rounded-2xl bg-[#0e0c9b] flex items-center justify-center mb-2 shadow-blue-900/20 shadow-lg group-hover:scale-110 transition-transform">
                                <BookOpen className="h-7 w-7 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2 group-hover:text-blue-900 transition-colors">
                                    Catálogo
                                </h3>
                                <p className="text-slate-500 text-sm leading-relaxed mb-6">
                                    Repositorio digital de documentación técnica, especificaciones y certificados de materias primas y productos.
                                </p>
                            </div>
                            <div className="mt-auto flex items-center text-blue-700 font-bold text-sm">
                                Acceder al repositorio <ArrowRight className="ml-2 h-4 w-4" />
                            </div>
                        </CardContent>
                    </Card>
                </Link>

                {/* 5. Configuración */}
                <Link href="/configuracion" className="group block">
                    <Card className="h-full border-2 border-slate-200 dark:border-slate-800 rounded-[2.5rem] shadow-sm hover:shadow-md hover:border-blue-500/50 transition-all bg-[#FFFBF7] dark:bg-slate-900">
                        <CardContent className="p-8 flex flex-col items-start gap-4 h-full">
                            <div className="h-14 w-14 rounded-2xl bg-[#0e0c9b] flex items-center justify-center mb-2 shadow-blue-900/20 shadow-lg group-hover:scale-110 transition-transform">
                                <Settings className="h-7 w-7 text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2 group-hover:text-blue-900 transition-colors">
                                    Configuración
                                </h3>
                                <p className="text-slate-500 text-sm leading-relaxed mb-6">
                                    Gestión de usuarios, permisos y configuración global de parámetros del sistema.
                                </p>
                            </div>
                            <div className="mt-auto flex items-center text-blue-700 font-bold text-sm">
                                Acceder a ajustes <ArrowRight className="ml-2 h-4 w-4" />
                            </div>
                        </CardContent>
                    </Card>
                </Link>

                {/* 6. Manual de Formulación (Disabled) */}
                {showBitacora && (
                    <Card className="h-full border-2 border-slate-200 dark:border-slate-800 rounded-[2.5rem] shadow-sm bg-[#FFFBF7] dark:bg-slate-900 opacity-60">
                        <CardContent className="p-8 flex flex-col items-start gap-4 h-full relative">
                            <Badge className="absolute top-6 right-6 bg-slate-200 text-slate-600 border-none px-3 font-bold rounded-full">
                                DESARROLLO
                            </Badge>
                            <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-2">
                                <Beaker className="h-7 w-7 text-slate-400" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
                                    Manual de Formulación Ginez
                                </h3>
                                <p className="text-slate-500 text-sm leading-relaxed mb-6">
                                    Consulta rápida de fórmulas maestras y procedimientos técnicos de elaboración.
                                </p>
                            </div>
                            <div className="mt-auto w-12 h-1 bg-slate-200 rounded-full" />
                        </CardContent>
                    </Card>
                )}
            </div>

            <div className="flex justify-center items-center text-xs text-slate-400 pt-8 border-t mt-8">
                <p>© 2026 Ginez. Laboratorio de Calidad y Desarrollo</p>
            </div>
        </div>
    )
}
