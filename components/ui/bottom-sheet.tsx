import Icon from "@/components/ui/icons";
import BottomSheetBase, {
    BottomSheetBackdrop,
    BottomSheetView,
    type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import React, {
    forwardRef,
    useCallback,
    useImperativeHandle,
    useMemo,
    useRef,
} from "react";
import { Pressable, Text, View, type StyleProp, type ViewStyle } from "react-native";

export interface BottomSheetRef {
    open: () => void;
    close: () => void;
    expand: () => void;
    snapToIndex: (index: number) => void;
}

export interface BottomSheetProps {
    children: React.ReactNode;
    /** Title displayed in the header */
    title?: string;
    /** Snap points for the sheet (default: ["50%"]) */
    snapPoints?: (string | number)[];
    /** Show close button in header (default: true when title is provided) */
    showCloseButton?: boolean;
    /** Bottom inset for detached mode (default: 94) */
    bottomInset?: number;
    /** Horizontal margin for detached mode (default: 24) */
    horizontalMargin?: number;
    /** Enable detached mode (default: true) */
    detached?: boolean;
    /** Enable dynamic sizing (default: true) */
    enableDynamicSizing?: boolean;
    /** Enable pan down to close (default: true) */
    enablePanDownToClose?: boolean;
    /** Show backdrop (default: true) */
    showBackdrop?: boolean;
    /** Custom container style */
    style?: StyleProp<ViewStyle>;
    /** Callback when sheet closes */
    onClose?: () => void;
    /** Callback when sheet opens */
    onOpen?: () => void;
}

const BottomSheet = forwardRef<BottomSheetRef, BottomSheetProps>(
    (
        {
            children,
            title,
            snapPoints: customSnapPoints,
            showCloseButton,
            bottomInset = 94,
            horizontalMargin = 24,
            detached = true,
            enableDynamicSizing = true,
            enablePanDownToClose = true,
            showBackdrop = true,
            style,
            onClose,
            onOpen,
        },
        ref
    ) => {
        const bottomSheetRef = useRef<BottomSheetBase>(null);
        const snapPoints = useMemo(
            () => customSnapPoints ?? ["50%"],
            [customSnapPoints]
        );

        useImperativeHandle(ref, () => ({
            open: () => {
                bottomSheetRef.current?.snapToIndex(0);
                onOpen?.();
            },
            close: () => {
                bottomSheetRef.current?.close();
            },
            expand: () => {
                bottomSheetRef.current?.expand();
                onOpen?.();
            },
            snapToIndex: (index: number) => {
                bottomSheetRef.current?.snapToIndex(index);
            },
        }));

        const handleClose = useCallback(() => {
            bottomSheetRef.current?.close();
        }, []);

        const handleSheetChanges = useCallback(
            (index: number) => {
                if (index === -1) {
                    onClose?.();
                }
            },
            [onClose]
        );

        const renderBackdrop = useCallback(
            (props: BottomSheetBackdropProps) =>
                showBackdrop ? (
                    <BottomSheetBackdrop
                        {...props}
                        disappearsOnIndex={-1}
                        appearsOnIndex={0}
                        opacity={0.5}
                    />
                ) : null,
            [showBackdrop]
        );

        const shouldShowHeader = title || showCloseButton;
        const shouldShowCloseButton = showCloseButton ?? !!title;

        return (
            <BottomSheetBase
                ref={bottomSheetRef}
                index={-1}
                snapPoints={snapPoints}
                enablePanDownToClose={enablePanDownToClose}
                bottomInset={detached ? bottomInset : 0}
                enableDynamicSizing={enableDynamicSizing}
                detached={detached}
                backdropComponent={renderBackdrop}
                onChange={handleSheetChanges}
                style={[
                    detached && { marginHorizontal: horizontalMargin },
                    style,

                ]}
                handleIndicatorStyle={{
                    backgroundColor: "#9CA3AF",
                }}


            >
                <BottomSheetView className="flex-1 p-4 bg-white dark:bg-black">
                    {shouldShowHeader && (
                        <View className="flex-row justify-between items-center mb-4 bg-white dark:bg-black">
                            {title ? (
                                <Text className="text-xl font-semibold text-black dark:text-white">
                                    {title}
                                </Text>
                            ) : (
                                <View />
                            )}
                            {shouldShowCloseButton && (
                                <Pressable
                                    onPress={handleClose}
                                    hitSlop={8}
                                    className="p-1"
                                >
                                    <Icon name="X" size={24} color="#6B7280" />
                                </Pressable>
                            )}
                        </View>
                    )}
                    {children}
                </BottomSheetView>
            </BottomSheetBase>
        );
    }
);

BottomSheet.displayName = "BottomSheet";

export default BottomSheet;

