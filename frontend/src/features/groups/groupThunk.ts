// src/features/groups/groupThunk.ts
import { createAsyncThunk } from "@reduxjs/toolkit";
import { api, getErrorMessage } from "../../lib/apiClient";
import type {
  Group,
  CreateGroupPayload,
  UpdateGroupPayload,
  AddMembersPayload,
} from "./groupTypes";

export const fetchGroups = createAsyncThunk<
  Group[],
  void,
  { rejectValue: string }
>("groups/fetchGroups", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get("/groups");
    return res.data.data.groups as Group[];
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const fetchGroupById = createAsyncThunk<
  Group,
  string,
  { rejectValue: string }
>("groups/fetchGroupById", async (groupId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/groups/${groupId}`);
    return res.data.data.group as Group;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const createGroup = createAsyncThunk<
  Group,
  CreateGroupPayload,
  { rejectValue: string }
>("groups/createGroup", async (payload, { rejectWithValue }) => {
  try {
    const res = await api.post("/groups", payload);
    return res.data.data.group as Group;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const updateGroup = createAsyncThunk<
  Group,
  { groupId: string; data: UpdateGroupPayload },
  { rejectValue: string }
>("groups/updateGroup", async ({ groupId, data }, { rejectWithValue }) => {
  try {
    const res = await api.patch(`/groups/${groupId}`, data);
    return res.data.data.group as Group;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const deleteGroup = createAsyncThunk<
  void,
  string,
  { rejectValue: string }
>("groups/deleteGroup", async (groupId, { rejectWithValue }) => {
  try {
    await api.delete(`/groups/${groupId}`);
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const addMembers = createAsyncThunk<
  Group,
  { groupId: string; data: AddMembersPayload },
  { rejectValue: string }
>("groups/addMembers", async ({ groupId, data }, { rejectWithValue }) => {
  try {
    const res = await api.post(`/groups/${groupId}/members`, data);
    return res.data.data.group as Group;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const removeMember = createAsyncThunk<
  Group,
  { groupId: string; memberId: string },
  { rejectValue: string }
>("groups/removeMember", async ({ groupId, memberId }, { rejectWithValue }) => {
  try {
    const res = await api.delete(`/groups/${groupId}/members/${memberId}`);
    return res.data.data.group as Group;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const leaveGroup = createAsyncThunk<
  void,
  string,
  { rejectValue: string }
>("groups/leaveGroup", async (groupId, { rejectWithValue }) => {
  try {
    await api.post(`/groups/${groupId}/leave`);
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});
