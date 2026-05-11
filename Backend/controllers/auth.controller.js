const jwt = require('jsonwebtoken')
const userModel = require("../models/user.models")
const bcrypt=require('bcrypt')
require("dotenv").config()
const cloudinary = require("../config/cloudinary");
const uploadToCloudinary =
  require("../config/cloudinaryUploader");

function isStrongPassword(password) {
  const regex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

  return regex.test(password);
}

async function registerUser(req, res){

    const { name, roll, email, password, role = "student" } = req.body

    // res.status(201).json({
    //     message:"Successful"
    // })
    if (!isStrongPassword(password)) {
  return res.status(400).json({
    message:
      "Password must be 8+ chars, include uppercase, lowercase, number & special character"
  });
}
    const isUserAlreadyExists = await userModel.findOne({
        $or: [{ roll },
        { email }]
    })

    if (isUserAlreadyExists) {
        return res.status(409).json({
            message: "Student Already Registered!"
        })
    }

    const hash=await bcrypt.hash(password,10)
    try{
         let imageUrl = "";

      if (req.file) {

         const uploadedImage =
        await uploadToCloudinary(
          req.file.buffer
        );

      imageUrl =
        uploadedImage.secure_url;

      }

        const user = await userModel.create({
        name,
        roll,
        email,
        password:hash,
        role,
        profileImage: imageUrl
    })

    const token = jwt.sign({
        id: user._id,
        role: user.role
    }, process.env.JWT_SECRET)

    res.cookie("token", token)

    res.status(201).json({
        message: "User Registered Successfully!",
        user: {
            id: user._id,
            name: user.name,
            roll: user.roll,
            role: user.role
        }
    })
    }catch(error) {

  if (error.name === "ValidationError") {
    return res.status(400).json({
      message: Object.values(error.errors)[0].message
    });
  }

  if (error.code === 11000) {
    return res.status(400).json({
      message: "Email already exists"
    });
  }
  res.status(500).json({
    error: error.message
  });
}
    
}

async function loginUser(req,res){
    const {roll,email,password}=req.body
    const user=await userModel.findOne({
        $or:[{roll},
            {email}
        ]
    })

    if(!user){
        return res.status(401).json({
            message:"Invalid Credentials!"
        })
    }

    const isPasswordValid=await bcrypt.compare(password,user.password)

    if(!isPasswordValid){
        return res.status(401).json({
            message:"Invalid Credentials!"
        })
    }

    const token = jwt.sign({
        id: user._id,
        role: user.role
    }, process.env.JWT_SECRET)

    res.cookie("token", token)

    res.status(201).json({
        message: "User Logged in Successfully!",
        user: {
            id: user._id,
            name: user.name,
            roll: user.roll,
            role: user.role
        }
    })
}

async function logout(req, res) {
  await res.clearCookie("token", {
    httpOnly: true,
    sameSite: "strict"
  });

  return res.status(200).json({
    message: "Logged out successfully"
  });
}

async function getAllUsers(req, res) {
  try {
    const users = await userModel.find().select("-password");

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch users"
    });
  }
}

async function getMyDetails(req,res){
    const data=await userModel.findById(req.user.id).select("-password -__v")
    return res.status(201).json({
        details:data
    })
}


async function changePassword(req, res) {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required"
      });
    }

    const user = await userModel.findById(userId).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    if(userId!=user._id){
        return res.status(401).json({
        success: false,
        message: "Unauthorized"
      });
    }
    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect"
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to change password"
    });
  }
}

async function updateProfileImage(req, res) {

  try {

    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({
        message: "Image is required"
      });
    }

    const uploadedImage =
      await uploadToCloudinary(
        req.file.buffer
      );

    const updatedUser =
      await userModel.findByIdAndUpdate(
        userId,
        {
          profileImage:
            uploadedImage.secure_url
        },
        { new: true }
      );

    return res.status(200).json({
      message: "Profile updated",
      user: updatedUser
    });

  } catch(err){

    return res.status(500).json({
      message: err.message
    });
  }
}
module.exports={registerUser,loginUser,logout,getAllUsers,getMyDetails,changePassword,updateProfileImage}