import apiClient from './client';

export type ParentAccess = { parentApprovalRequired: boolean };

export const getParentAccess = async () =>
  (await apiClient.get<ParentAccess>('/settings/parent-access')).data;

export const setParentAccess = async (parentApprovalRequired: boolean) =>
  (
    await apiClient.put<ParentAccess & { autoApproved: number }>(
      '/settings/parent-access',
      { parentApprovalRequired },
    )
  ).data;
  