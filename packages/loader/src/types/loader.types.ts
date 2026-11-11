export interface LoaderProps {
    isLoading: boolean;
    children: React.ReactNode;
    message?: string;
    overlay: boolean;
}