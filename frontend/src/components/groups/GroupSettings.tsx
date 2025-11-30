// src/components/groups/GroupSettings.tsx
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { updateGroup } from "../../features/groups/groupThunk";
import type { Group } from "../../features/groups/groupTypes";

const schema = z.object({
  name: z.string().min(2, "At least 2 characters").max(100),
  description: z.string().max(500).optional(),
  simplifyDebts: z.boolean(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  group: Group;
  onClose: () => void;
}

export const GroupSettings = ({ group, onClose }: Props) => {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.groups);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: group.name,
      description: group.description || "",
      simplifyDebts: group.simplifyDebts,
    },
  });

  const onSubmit = async (data: FormData) => {
    const action = await dispatch(
      updateGroup({
        groupId: group._id,
        data: {
          name: data.name,
          description: data.description,
          simplifyDebts: data.simplifyDebts,
        },
      }),
    );
    if (updateGroup.fulfilled.match(action)) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 max-w-lg w-full">
        <h2 className="text-xl font-semibold mb-4">Group Settings</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Group Name</label>
            <input
              className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              {...register("name")}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm mb-1">Description</label>
            <textarea
              className="w-full rounded bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              rows={3}
              {...register("description")}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-400">
                {errors.description.message}
              </p>
            )}
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="rounded"
                {...register("simplifyDebts")}
              />
              <span>Simplify debts</span>
            </label>
            <p className="text-xs text-slate-500 mt-1 ml-6">
              When enabled, minimizes the number of transactions needed to
              settle all debts
            </p>
          </div>

          {error && (
            <div className="text-sm text-red-400 bg-red-950/40 border border-red-900 rounded px-3 py-2">
              {error}
            </div>
          )}

          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !isDirty}
              className="px-4 py-2 rounded bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-sm font-medium"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
