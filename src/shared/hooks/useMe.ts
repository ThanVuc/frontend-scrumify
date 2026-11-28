import { useQuery } from "@tanstack/react-query";
import { getMe } from "../apis/user.api";
import { AUTH_QUERY_KEYS } from "../constants";
import { ApiError } from "../types/error";

export const useMe = () => {
    return useQuery({
        queryKey: AUTH_QUERY_KEYS.currentUser,
        queryFn: getMe,
        retry: (failureCount, error) =>
            !(error instanceof ApiError && error.status === 401) &&
            failureCount < 1,
    });
};
