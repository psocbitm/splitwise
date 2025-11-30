// src/features/groups/groupSlice.ts
import { createSlice, isAnyOf, type PayloadAction } from "@reduxjs/toolkit";
import type { GroupState, Group } from "./groupTypes";
import {
  fetchGroups,
  fetchGroupById,
  createGroup,
  updateGroup,
  deleteGroup,
  addMembers,
  removeMember,
  leaveGroup,
} from "./groupThunk";

const initialState: GroupState = {
  groups: [],
  selectedGroup: null,
  loading: false,
  error: null,
};

const groupSlice = createSlice({
  name: "groups",
  initialState,
  reducers: {
    clearSelectedGroup(state) {
      state.selectedGroup = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch groups
    builder.addCase(
      fetchGroups.fulfilled,
      (state, action: PayloadAction<Group[]>) => {
        state.groups = action.payload;
      },
    );

    // Fetch single group
    builder.addCase(
      fetchGroupById.fulfilled,
      (state, action: PayloadAction<Group>) => {
        state.selectedGroup = action.payload;
        // Update in list if exists
        const idx = state.groups.findIndex((g) => g._id === action.payload._id);
        if (idx !== -1) {
          state.groups[idx] = action.payload;
        }
      },
    );

    // Create group
    builder.addCase(
      createGroup.fulfilled,
      (state, action: PayloadAction<Group>) => {
        state.groups.unshift(action.payload);
      },
    );

    // Update group
    builder.addCase(
      updateGroup.fulfilled,
      (state, action: PayloadAction<Group>) => {
        const idx = state.groups.findIndex((g) => g._id === action.payload._id);
        if (idx !== -1) {
          state.groups[idx] = action.payload;
        }
        if (state.selectedGroup?._id === action.payload._id) {
          state.selectedGroup = action.payload;
        }
      },
    );

    // Delete group
    builder.addCase(deleteGroup.fulfilled, (state, action) => {
      const groupId = action.meta.arg;
      state.groups = state.groups.filter((g) => g._id !== groupId);
      if (state.selectedGroup?._id === groupId) {
        state.selectedGroup = null;
      }
    });

    // Add members
    builder.addCase(
      addMembers.fulfilled,
      (state, action: PayloadAction<Group>) => {
        const idx = state.groups.findIndex((g) => g._id === action.payload._id);
        if (idx !== -1) {
          state.groups[idx] = action.payload;
        }
        if (state.selectedGroup?._id === action.payload._id) {
          state.selectedGroup = action.payload;
        }
      },
    );

    // Remove member
    builder.addCase(
      removeMember.fulfilled,
      (state, action: PayloadAction<Group>) => {
        const idx = state.groups.findIndex((g) => g._id === action.payload._id);
        if (idx !== -1) {
          state.groups[idx] = action.payload;
        }
        if (state.selectedGroup?._id === action.payload._id) {
          state.selectedGroup = action.payload;
        }
      },
    );

    // Leave group
    builder.addCase(leaveGroup.fulfilled, (state, action) => {
      const groupId = action.meta.arg;
      state.groups = state.groups.filter((g) => g._id !== groupId);
      if (state.selectedGroup?._id === groupId) {
        state.selectedGroup = null;
      }
    });

    // Generic pending handler
    builder.addMatcher(
      isAnyOf(
        fetchGroups.pending,
        fetchGroupById.pending,
        createGroup.pending,
        updateGroup.pending,
        deleteGroup.pending,
        addMembers.pending,
        removeMember.pending,
        leaveGroup.pending,
      ),
      (state) => {
        state.loading = true;
        state.error = null;
      },
    );

    // Generic rejected handler
    builder.addMatcher(
      isAnyOf(
        fetchGroups.rejected,
        fetchGroupById.rejected,
        createGroup.rejected,
        updateGroup.rejected,
        deleteGroup.rejected,
        addMembers.rejected,
        removeMember.rejected,
        leaveGroup.rejected,
      ),
      (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) ?? "Request failed";
      },
    );

    // Generic fulfilled handler
    builder.addMatcher(
      isAnyOf(
        fetchGroups.fulfilled,
        fetchGroupById.fulfilled,
        createGroup.fulfilled,
        updateGroup.fulfilled,
        deleteGroup.fulfilled,
        addMembers.fulfilled,
        removeMember.fulfilled,
        leaveGroup.fulfilled,
      ),
      (state) => {
        state.loading = false;
        state.error = null;
      },
    );
  },
});

export const { clearSelectedGroup, clearError } = groupSlice.actions;
export default groupSlice.reducer;
