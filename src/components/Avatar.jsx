// Shows the user's photo, or a yellow circle with the first letter of the name
function Avatar({ user, className = "w-9 h-9 text-base" }) {
  if (user?.avatar) {
    return (
      <img
        src={user.avatar}
        alt={`${user.name?.firstname ?? "User"}'s photo`}
        className={`${className} rounded-full object-cover shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${className} rounded-full bg-primary text-dark font-bold flex items-center justify-center uppercase shrink-0`}
    >
      {user?.name?.firstname?.[0] ?? "U"}
    </div>
  );
}

export default Avatar;