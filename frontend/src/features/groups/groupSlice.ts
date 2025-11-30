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
    builder.addCase(
      fetchGroups.fulfilled,
      (state, action: PayloadAction<Group[]>) => {
        state.groups = action.payload;
      },
    );

    builder.addCase(
      fetchGroupById.fulfilled,
      (state, action: PayloadAction<Group>) => {
        state.selectedGroup = action.payload;

        const idx = state.groups.findIndex((g) => g._id === action.payload._id);
        if (idx !== -1) {
          state.groups[idx] = action.payload;
        }
      },
    );

    builder.addCase(
      createGroup.fulfilled,
      (state, action: PayloadAction<Group>) => {
        state.groups.unshift(action.payload);
      },
    );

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

    builder.addCase(deleteGroup.fulfilled, (state, action) => {
      const groupId = action.meta.arg;
      state.groups = state.groups.filter((g) => g._id !== groupId);
      if (state.selectedGroup?._id === groupId) {
        state.selectedGroup = null;
      }
    });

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

    builder.addCase(leaveGroup.fulfilled, (state, action) => {
      const groupId = action.meta.arg;
      state.groups = state.groups.filter((g) => g._id !== groupId);
      if (state.selectedGroup?._id === groupId) {
        state.selectedGroup = null;
      }
    });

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
