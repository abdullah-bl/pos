import { Link } from "expo-router";


export default function Index() {
    return (
        <div className="flex-1 items-center justify-center">
            <h1 className="text-2xl font-bold">
                Welcome to Shasha
            </h1>
            <p className="text-gray-500">
                Shasha is a platform for creating and managing your devices.
            </p>

            <Link href="/shasha" className="bg-blue-500 text-white px-4 py-2 rounded-md">
                Register Device as a ShaSha
            </Link>


            <h3>
                TEST LIVE RELOADING
            </h3>

            <button onClick={() => {
                console.log('clicked');
            }}>
                Click me
            </button>
        </div>
    )
}