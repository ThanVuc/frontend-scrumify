import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { AUTH_QUERY_KEYS } from "@/shared/constants";
import { login } from "../api/login.api";

export const useLogin = () => {
    return useMutation({
        mutationFn: login,
        onSuccess: async () => {
            await queryClient.refetchQueries({
                queryKey: AUTH_QUERY_KEYS.currentUser,
            });
        },
    });
};
