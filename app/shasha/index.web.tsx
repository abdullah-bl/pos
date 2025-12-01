import { trpc } from "@/lib/trpc";
import { useEffect } from "react";

console.log('Shasha');

export default function ShashaWeb() {

    // mutation
    const { data, mutate: registerDevice, isPending: isLoading } = trpc.devices.register.useMutation({});

    const handleRegisterDevice = () => {
        registerDevice({
            info: {
                location: {},
            },
        });
    }


    useEffect(() => {
        console.log(data);
        handleRegisterDevice();
    }, [data]);

    const handleGetDevice = () => {
        console.log('get device');
    }

    return (
        <div className="flex-1 items-center justify-center">
            <h1 className="text-2xl font-bold">Hello</h1>
            <button onClick={handleGetDevice} disabled={isLoading}>
                Handle Get Device
            </button>
            <div className="text-black dark:text-white">{JSON.stringify(data)}</div>
        </div>
    )
}