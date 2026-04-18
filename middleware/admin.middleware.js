async function adminCheck(req, res, next) {
  try {
    const decoded = req.user
    if (decoded.role !== "admin") {
      return res.status(403).json({
        message: "You are not Admin to perform this operation!"
      });
    }
    next();

  } catch (err) {
    return res.status(401).json({ message: "Unauthorized" });
  }
}

module.exports={adminCheck}