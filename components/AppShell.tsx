"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn, getBasePath } from "@/lib/utils"
import {
    LayoutDashboard,
    BookOpen,
    Settings,
    Menu,
    X,
    ClipboardList,
    Microscope,
    BarChart3,
    LogOut,
    User as UserIcon,
    Loader2,
    Moon,
    Sun,
    ChevronRight,
    Package,
    LineChart,
    Activity,
    Clock,
    ShieldCheck,
    Star
} from "lucide-react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/AuthProvider"
import { useTheme } from "next-themes"
import { NotificationBell } from "@/components/NotificationBell"

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
    const basePath = getBasePath()
    const { user, profile, loading, signOut, refreshProfile } = useAuth()
    const { setTheme, theme } = useTheme()
    const [mounted, setMounted] = useState(false)
    // Sesión viva pero sin perfil: hay que avisarlo, no dejar que parezca normal.
    const [sesionIncompleta, setSesionIncompleta] = useState(false)
    const [reconectando, setReconectando] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    /**
     * Con usuario pero sin perfil, la app se ve casi normal: solo cambia el
     * nombre de arriba. Un operador no tiene cómo notarlo y se entera hasta que
     * intenta guardar un lote que ya midió. Se espera unos segundos para no
     * parpadear durante la carga legítima.
     */
    useEffect(() => {
        if (loading || !user || profile) {
            setSesionIncompleta(false)
            return
        }
        const t = setTimeout(() => setSesionIncompleta(true), 6000)
        return () => clearTimeout(t)
    }, [user, profile, loading])

    const reconectar = async () => {
        setReconectando(true)
        try {
            await refreshProfile()
        } finally {
            setReconectando(false)
        }
    }

    const isLoginPage = pathname === "/login" || pathname === "/login/"

    // Solo la pantalla de Configuración en sí, no lo que cuelga de ella.
    const esConfiguracion = pathname === "/configuracion" || pathname === "/configuracion/"

    if (isLoginPage) {
        return (
            <div className="min-h-screen bg-background relative">
                <div className="absolute top-4 right-4 z-50">
                    <button
                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                        className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors text-slate-500"
                        title="Cambiar tema"
                    >
                        {mounted && theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                    </button>
                </div>
                {children}
            </div>
        )
    }

    const NavItem = ({ href, icon: Icon, label, disabled = false, exact = false }: { href: string, icon: any, label: string, disabled?: boolean, exact?: boolean }) => {
        const isActive = exact
            ? (pathname === href || pathname === href + '/')
            : (pathname === href || pathname === href + '/' || (href !== "/" && pathname?.startsWith(href + '/')))

        if (disabled) {
            return (
                <div className={cn(
                    "flex items-center gap-3 py-2.5 text-sm font-medium text-slate-400 cursor-not-allowed opacity-70 transition-all duration-200",
                    isSidebarCollapsed ? "justify-center px-2" : "px-4"
                )}>
                    <Icon className="h-5 w-5" />
                    {!isSidebarCollapsed && <span>{label}</span>}
                </div>
            )
        }

        return (
            <Link
                href={`${basePath}${href}`}
                className={cn(
                    "flex items-center gap-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 group",
                    isSidebarCollapsed ? "justify-center px-2" : "px-4",
                    isActive
                        ? "bg-[#1e2756] text-white shadow-md"
                        : "text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:text-blue-900 dark:hover:text-blue-400"
                )}
                onClick={() => setMobileMenuOpen(false)}
                title={isSidebarCollapsed ? label : undefined}
            >
                <Icon className={cn("h-5 w-5 min-w-[20px]", isActive ? "text-white" : "text-slate-400 group-hover:text-blue-900 dark:group-hover:text-blue-400")} />
                {!isSidebarCollapsed && <span className="truncate">{label}</span>}
            </Link>
        )
    }

    const MobileNavItem = ({ href, icon: Icon, label, exact = false }: { href: string, icon: any, label: string, exact?: boolean }) => (
        <Link
            href={`${basePath}${href}`}
            className={cn(
                "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-colors",
                (exact ? (pathname === href || pathname === href + '/') : (pathname === href || pathname === href + '/' || (href !== "/" && pathname?.startsWith(href + '/'))))
                    ? "bg-blue-50 text-blue-900"
                    : "text-slate-600 hover:bg-slate-50"
            )}
            onClick={() => setMobileMenuOpen(false)}
        >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
        </Link>
    )

    return (
        <div className="flex min-h-screen bg-[#FDFDFD] dark:bg-zinc-950">
            {sesionIncompleta && (
                <div className="fixed top-0 left-0 right-0 z-[9999] bg-amber-500 text-amber-950 px-4 py-2.5 flex flex-wrap items-center gap-3 shadow-lg">
                    <span className="text-sm font-semibold">
                        No se pudo cargar tu perfil. No captures lotes en este estado: quedarían sin tu sucursal ni tu nombre.
                    </span>
                    <div className="flex gap-2 ml-auto">
                        <Button
                            size="sm"
                            variant="outline"
                            className="rounded-full bg-white/90 border-amber-700/30 text-amber-950 hover:bg-white gap-2"
                            onClick={reconectar}
                            disabled={reconectando}
                        >
                            {reconectando && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                            Reconectar
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            className="rounded-full text-amber-950 hover:bg-amber-600/30"
                            onClick={signOut}
                        >
                            Volver a entrar
                        </Button>
                    </div>
                </div>
            )}
            {/* Desktop Sidebar */}
            <aside
                className={cn(
                    "hidden md:flex flex-col bg-[#FFFBF7] dark:bg-zinc-900 border-r h-screen sticky top-0 z-40 shadow-[1px_0_20px_0_rgba(0,0,0,0.02)] transition-all duration-300 ease-in-out",
                    isSidebarCollapsed ? "w-20" : "w-64"
                )}
            >
                {/* Toggle Button */}
                <button
                    onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                    className="absolute -right-3 top-9 z-50 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 shadow-sm rounded-full p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-700 text-slate-500 transition-colors"
                    title={isSidebarCollapsed ? "Expandir menú" : "Contraer menú"}
                >
                    {isSidebarCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronRight className="h-3 w-3 rotate-180" />}
                </button>

                {/* Logo Area */}
                <div className={cn("flex justify-center transition-all duration-300", isSidebarCollapsed ? "p-4" : "p-4 pb-8")}>
                    <Link href={`${basePath}/`} className="w-full flex justify-center overflow-hidden">
                        {isSidebarCollapsed ? (
                            <img
                                src={`${basePath}/logo-small.png`}
                                alt="GINEZ Logo"
                                className="h-10 w-10 object-contain"
                            />
                        ) : (
                            <img
                                src={`${basePath}/logo.png`}
                                alt="GINEZ"
                                className="h-16 w-full object-contain max-w-[220px]"
                            />
                        )}
                    </Link>
                </div>

                {/* Navigation */}
                <div className={cn("flex-1 space-y-8 overflow-y-auto py-2 scrollbar-thin", isSidebarCollapsed ? "px-2" : "px-4")}>
                    <div className="space-y-1">
                        {!isSidebarCollapsed && <h3 className="px-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">General</h3>}
                        <NavItem href="/" icon={LayoutDashboard} label="Panel Principal" />
                    </div>

                    <div className="space-y-1">
                        {!isSidebarCollapsed && <h3 className="px-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Producción</h3>}

                        {/* Bitácora: Hide for administrative/sales roles */}
                        {!['gerente_sucursal', 'gerente', 'director_operaciones', 'director_rh', 'mostrador', 'cajera', 'vendedor', 'director_compras'].includes(profile?.role?.toLowerCase() || '') && (
                            <NavItem href="/bitacora" icon={ClipboardList} label="Bitácora de Producción" />
                        )}

                        {/* Control Calidad: Hide for administrative/sales roles */}
                        {!['director_operaciones', 'mostrador', 'cajera', 'vendedor', 'director_compras'].includes(profile?.role?.toLowerCase() || '') && (
                            <NavItem href="/calidad" icon={Microscope} label="Control Calidad" />
                        )}

                        {/* Análisis de Operación: roles gerenciales/admin. El gerente de
                            sucursal entra, pero la pantalla le acota los datos a su
                            sucursal y le oculta el filtro de sucursales. */}
                        {['admin', 'gerente_calidad', 'coordinador', 'director_operaciones', 'director_compras', 'director_rh', 'gerente_sucursal', 'gerente'].includes(profile?.role?.toLowerCase() || '') && (
                            <NavItem href="/reportes" icon={BarChart3} label="Análisis de Operación" exact />
                        )}

                        {/* Control de Calidad FTQ/FY: todos los que producen o supervisan */}
                        {['admin', 'gerente_calidad', 'coordinador', 'director_operaciones', 'director_compras', 'director_rh', 'preparador', 'gerente_sucursal', 'gerente'].includes(profile?.role?.toLowerCase() || '') && (
                            <NavItem href="/reportes/fy" icon={Activity} label="Control de Calidad (FTQ/FY)" />
                        )}

                        {/* Auditorías presenciales: verificación de Calidad, sin preparadores */}
                        {['admin', 'gerente_calidad', 'coordinador', 'director_operaciones', 'director_compras', 'director_rh', 'gerente_sucursal', 'gerente'].includes(profile?.role?.toLowerCase() || '') && (
                            <NavItem href="/auditorias" icon={ShieldCheck} label="Auditorías Presenciales" />
                        )}

                        {/* Rezago de Captura: métrica de supervisión, sin preparadores */}
                        {['admin', 'gerente_calidad', 'coordinador', 'director_operaciones', 'director_compras', 'director_rh', 'gerente_sucursal', 'gerente'].includes(profile?.role?.toLowerCase() || '') && (
                            <NavItem href="/reportes/rezago" icon={Clock} label="Rezago de Captura" />
                        )}
                    </div>

                    <div className="space-y-1">
                        {!isSidebarCollapsed && <h3 className="px-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Soporte</h3>}

                        <NavItem href="/catalog" icon={BookOpen} label="Catálogo" />

                        {/* Productos especiales: solo quien asigna los códigos.
                            Se contempla `is_admin` además del rol: un administrador
                            puede tener cualquier rol y aun así debe verlo. */}
                        {(profile?.is_admin || ['admin', 'gerente_calidad', 'coordinador'].includes(profile?.role?.toLowerCase() || '')) && (
                            <NavItem href="/configuracion/especiales" icon={Star} label="Productos Especiales" />
                        )}

                        {/* Coincidencia exacta, no por prefijo: las pantallas que viven
                            dentro de /configuracion/ —como Productos Especiales— tienen
                            su propia entrada y marcaban las dos a la vez. */}
                        <Link
                            href={`${basePath}/configuracion`}
                            className={cn(
                                "flex items-center gap-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 group",
                                isSidebarCollapsed ? "justify-center px-2" : "px-4",
                                esConfiguracion
                                    ? "bg-[#1e2756] text-white shadow-md"
                                    : "text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:text-blue-900 dark:hover:text-blue-400"
                            )}
                            title={isSidebarCollapsed ? "Configuración" : undefined}
                        >
                            <Settings className={cn("h-5 w-5", esConfiguracion ? "text-white" : "text-slate-400 group-hover:text-blue-900 dark:group-hover:text-blue-400")} />
                            {!isSidebarCollapsed && <span>Configuración</span>}
                        </Link>
                    </div>
                </div>

                {/* Bottom Actions */}
                <div className="p-4 border-t bg-[#FFFBF7] dark:bg-zinc-900">
                    <div className={cn("flex items-center transition-all duration-300", isSidebarCollapsed ? "flex-col gap-4 justify-center" : "justify-between px-2")}>
                        <button
                            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors text-slate-500"
                            title="Cambiar tema"
                        >
                            {mounted && theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                        </button>

                        <div className={cn("flex items-center gap-1", isSidebarCollapsed ? "flex-col" : "")}>
                            <Link
                                href="/configuracion"
                                className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors text-slate-500"
                                title="Configuración"
                            >
                                <Settings className="h-5 w-5" />
                            </Link>
                            <button
                                onClick={async () => await signOut()}
                                className="p-2 rounded-full hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition-colors text-slate-500"
                                title="Cerrar Sesión"
                            >
                                <LogOut className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Mobile Header (Visible only on small screens) */}
            <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-zinc-900 border-b z-50 flex items-center justify-between px-4">
                <Link href={`${basePath}/`} className="flex items-center">
                    <img
                        src={`${basePath}/logo.png`}
                        alt="GINEZ"
                        className="h-8 object-contain"
                    />
                </Link>
                <div className="flex items-center gap-2">
                    <NotificationBell userId={user?.id ?? null} />
                    <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-slate-600">
                        {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            {mobileMenuOpen && (
                <div className="md:hidden fixed inset-0 z-40 bg-white dark:bg-zinc-900 pt-20 px-4 animate-in fade-in slide-in-from-top-10 duration-200 flex flex-col">
                    <div className="space-y-2 flex-1 overflow-y-auto">
                        <MobileNavItem href="/" icon={LayoutDashboard} label="Panel Principal" />

                        {/* Producción Mobile Section */}
                        {/* Bitácora en Mobile */}
                        {!['gerente_sucursal', 'gerente', 'director_operaciones', 'director_rh', 'mostrador', 'cajera', 'vendedor', 'director_compras'].includes(profile?.role?.toLowerCase() || '') && (
                            <MobileNavItem href="/bitacora" icon={ClipboardList} label="Bitácora de Producción" />
                        )}

                        {/* Control Calidad en Mobile */}
                        {!['gerente_sucursal', 'gerente', 'director_operaciones', 'mostrador', 'cajera', 'vendedor', 'director_compras'].includes(profile?.role?.toLowerCase() || '') && (
                            <MobileNavItem href="/calidad" icon={Microscope} label="Control Calidad" />
                        )}

                        {/* Análisis de Operación en Mobile */}
                        {['admin', 'gerente_calidad', 'coordinador', 'director_operaciones', 'director_compras', 'director_rh', 'gerente_sucursal', 'gerente'].includes(profile?.role?.toLowerCase() || '') && (
                            <MobileNavItem href="/reportes" icon={BarChart3} label="Análisis de Operación" exact />
                        )}

                        {/* Control de Calidad FTQ/FY en Mobile */}
                        {['admin', 'gerente_calidad', 'coordinador', 'director_operaciones', 'director_compras', 'director_rh', 'preparador', 'gerente_sucursal', 'gerente'].includes(profile?.role?.toLowerCase() || '') && (
                            <MobileNavItem href="/reportes/fy" icon={Activity} label="Control de Calidad (FTQ/FY)" />
                        )}

                        {/* Auditorías Presenciales en Mobile */}
                        {['admin', 'gerente_calidad', 'coordinador', 'director_operaciones', 'director_compras', 'director_rh', 'gerente_sucursal', 'gerente'].includes(profile?.role?.toLowerCase() || '') && (
                            <MobileNavItem href="/auditorias" icon={ShieldCheck} label="Auditorías Presenciales" />
                        )}

                        {/* Rezago de Captura en Mobile */}
                        {['admin', 'gerente_calidad', 'coordinador', 'director_operaciones', 'director_compras', 'director_rh', 'gerente_sucursal', 'gerente'].includes(profile?.role?.toLowerCase() || '') && (
                            <MobileNavItem href="/reportes/rezago" icon={Clock} label="Rezago de Captura" />
                        )}

                        {/* Soporte Mobile Section */}
                        <MobileNavItem href="/catalog" icon={BookOpen} label="Catálogo" />
                        {(profile?.is_admin || ["admin", "gerente_calidad", "coordinador"].includes(profile?.role?.toLowerCase() || "")) && (
                            <MobileNavItem href="/configuracion/especiales" icon={Star} label="Productos Especiales" />
                        )}
                        <MobileNavItem href="/configuracion" icon={Settings} label="Configuración" exact />
                    </div>

                    <div className="p-4 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between pb-8">
                        <button
                            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                            {mounted && theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                            <span>Tema</span>
                        </button>

                        <button
                            onClick={async () => {
                                setMobileMenuOpen(false);
                                await signOut();
                            }}
                            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-600 dark:text-red-400 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                            <LogOut className="h-5 w-5" />
                            <span>Salir</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Main Content Area */}
            <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${mobileMenuOpen ? 'overflow-hidden h-screen' : ''}`}>
                {/* Top Bar (Desktop) */}
                <header className="hidden md:flex h-20 items-center justify-end px-8 border-b border-slate-100 dark:border-zinc-800 bg-[#FDfDfD] dark:bg-zinc-900 sticky top-0 z-30">
                    {loading ? (
                        <div className="h-10 w-32 bg-slate-100 animate-pulse rounded-full" />
                    ) : (
                        <div className="flex items-center gap-4">
                            <NotificationBell userId={user?.id ?? null} />
                            <Link
                                href={`${basePath}/configuracion`}
                                className="flex items-center gap-4 pl-6 py-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer group"
                            >
                                <div className="text-right">
                                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-none group-hover:text-blue-900 transition-colors">
                                        {profile?.full_name || user?.email?.split('@')[0]}
                                    </p>
                                    <p className="text-[10px] text-slate-500 font-bold tracking-wider mt-1 uppercase">
                                        {profile?.area || 'USUARIO'}
                                    </p>
                                </div>
                                <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-slate-200 to-slate-100 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center border-2 border-white dark:border-zinc-800 shadow-sm group-hover:scale-105 transition-transform">
                                    {/* Using first letter or profile image if available */}
                                    {profile?.avatar_url ? (
                                        <img src={profile.avatar_url} alt="Avatar" className="h-full w-full rounded-full object-cover" />
                                    ) : (
                                        <UserIcon className="h-5 w-5 text-slate-500" />
                                    )}
                                </div>
                                <ChevronRight className="h-4 w-4 text-slate-300 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    )}
                </header>

                <main className="flex-1 p-6 md:p-10 mt-16 md:mt-0 overflow-y-auto w-full max-w-7xl mx-auto">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
                            <Loader2 className="h-10 w-10 animate-spin text-blue-900/50" />
                            <p className="text-slate-400 animate-pulse text-sm font-medium tracking-wide">CARGANDO RECURSOS...</p>
                        </div>
                    ) : (
                        children
                    )}
                </main>
            </div>
        </div>
    )
}
