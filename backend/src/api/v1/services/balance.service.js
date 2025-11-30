import Balance from "../../../models/balance.model.js";
import Group from "../../../models/group.model.js";
import { NotFoundError } from "../../../errors/not-found.error.js";

export const getBalances = async (groupId, userId) => {
  // Ensure user is member (security)
  const group = await Group.findOne({
    _id: groupId,
    "members.user": userId,
    isActive: true,
  });

  if (!group) {
    throw new NotFoundError("Group not found or access denied");
  }

  return await Balance.find({ group: groupId }).populate(
    "from to",
    "name email avatar",
  );
};
