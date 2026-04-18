async function authUser(req, res, next) {
  try {
    const token = req.cookies.token;

    const decoded = await require("jsonwebtoken").verify(
      token,
      process.env.JWT_SECRET
    );

    req.user = decoded;
    next();

  } catch (err) {
    return res.status(401).json({ message: "Unauthorized" });
  }
}

module.exports={authUser}