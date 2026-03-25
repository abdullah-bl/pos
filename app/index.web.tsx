import ThemeSwitcher from "@/components/ui/theme-switcher";
import { Link } from "expo-router";

export default function Index() {
    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
            <div className="mx-auto max-w-4xl px-4 py-16">
                {/* Hero Section */}
                <div className="text-center mb-16">
                    <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-6">
                        TinyPOS
                    </h1>
                    <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                        The modern, paperless POS system for restaurants. Manage your business from your phone, let customers order by scanning QR codes.
                    </p>
                </div>

                {/* Features */}
                <div className="grid md:grid-cols-3 gap-8 mb-16">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                        <div className="text-4xl mb-4">📱</div>
                        <h3 className="text-xl font-semibold mb-2 dark:text-white">Merchant App</h3>
                        <p className="text-gray-600 dark:text-gray-400">
                            Manage orders, inventory, tables, and analytics from your mobile device.
                        </p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                        <div className="text-4xl mb-4">🍽️</div>
                        <h3 className="text-xl font-semibold mb-2 dark:text-white">QR Ordering</h3>
                        <p className="text-gray-600 dark:text-gray-400">
                            Customers scan QR codes to browse your menu and place orders - no app download needed.
                        </p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
                        <div className="text-4xl mb-4">💳</div>
                        <h3 className="text-xl font-semibold mb-2 dark:text-white">Easy Payments</h3>
                        <p className="text-gray-600 dark:text-gray-400">
                            Accept multiple payment methods including cards, digital wallets, and cash.
                        </p>
                    </div>
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <Link 
                        href="/(app)" 
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-8 rounded-lg transition-colors"
                    >
                        Merchant Login
                    </Link>
                    <Link 
                        href="/(auth)" 
                        className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white font-semibold py-4 px-8 rounded-lg border-2 border-gray-300 dark:border-gray-600 transition-colors"
                    >
                        Get Started
                    </Link>
                </div>

                {/* Demo Info */}
                <div className="mt-16 text-center">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Built with Expo and Convex • One codebase for mobile and web
                    </p>
                </div>

                <div className="mt-8 flex justify-center">
                    <ThemeSwitcher />
                </div>
            </div>
        </div>
    )
}