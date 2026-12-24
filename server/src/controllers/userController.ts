import type { Request, Response, NextFunction } from "express";
import prisma from "../db/prismaClient.js";
import { createUserSchema, updateUserSchema,userQuerySchema, changePasswordSchema  } from "../schema/userSchema.js";
import { generatePassword, hashPassword, comparePassword } from "../utils/password.js";
import { sendTemporaryPasswordEmail } from "../utils/email.js";
import { getPagination} from "../utils/pagination.js";
import { paginationSchema } from "../schema/paginationSchema.js";
import tr from "zod/v4/locales/tr.js";

export const createUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // 1. Validate admin's input
    const validatedData = createUserSchema.parse(req.body); //schema.parse() will check the input data

    // 2. Generate temporary password
    const temporaryPassword = generatePassword();

    // 3. Hash the password
    const hashedPassword = await hashPassword(temporaryPassword);

    // 4. Create user in database
    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        phone: validatedData.phone,
        townshipId: validatedData.townshipId,
        password: hashedPassword,
        mustChangePassword: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        townshipId: true,
        profileImage: true,
        mustChangePassword: true,
        createdAt: true,
      },
    });

    // 5. Send temporary password to user's email
        await sendTemporaryPasswordEmail(
        user.email,
        user.name,
        temporaryPassword
        );

    // 6. Send response
    res.status(201).json({
    success: true,
    message: "User created and temporary password sent to email",
    data: {
    user,
  },
});

  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async(
  req:  Request,
  res: Response,
  next: NextFunction
)=> {
  try{
    // Validate pagination parameters
    const { page, limit } = paginationSchema.parse(req.query);
    
    //calculate skip and take values for pagination
    const { skip, take } = getPagination({page, limit});

    // Validate search query parameter
    const { search } = userQuerySchema.parse(req.query);

    // Build the where condition for search functionality
    const where = search ? {
      OR: [
        {
          name: {
            contains: search,
            mode: "insensitive" as const, //insensitive access small or capital letter of name 
          },
        },
        {
          email: {
            contains: search,
            mode: "insensitive" as const,
          },
        },
        {
          phone: {
            contains: search,
          },
        },
      ],
    }
  : {};

    // Get total count of users
    const [users, totalUsers] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        skip,
        take,
        select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        townshipId: true,
        township: {
          select: {
            name: true,
            city: { select: { name: true } },
          },
        },
        profileImage: true,
        mustChangePassword: true,
        createdAt: true,
      },orderBy: {
        createdAt: 'desc',
      },
    }),
    prisma.user.count({
      where,
    }),
    ])

      //calculate the total number of pages
    const totalPages = Math.ceil(totalUsers / limit);



    if (search && totalUsers === 0) {
    return res.status(200).json({
      success: true,
      message: "No users found matching your search.",
      data: [],
      pagination: {
        currentPage: page,
        limit,
        totalUsers,
        totalPages,
      },
    });
      }
    
  
  // respond with the paginated users and pagination info
  res.status(200).json({
    success: true,
    data: users,
    pagination: {
      totalUsers,
      totalPages,
      limit
    }
  })

  } catch (error){
   next(error)
  }
}

export const getUserById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try{
    const userId = Number(req.params.id);
     if(!Number.isInteger(userId) || userId <= 0){
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: { 
      id: true,
      name: true,
      email: true,
      phone: true,
      townshipId: true,
      profileImage: true,
      mustChangePassword: true,
      createdAt: true,}
    });

    if (!user){
      res.status(404).json({
        success: false,
        message: 'User not found'
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: user,
    })
  } catch (error) {
    next(error);
  }
}

export const updateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
)=> {
  try {
    const userId = Number(req.params.id);

    if(!Number.isInteger(userId) || userId <= 0){
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const validatedData = updateUserSchema.parse(req.body);

    const user = await prisma.user.update({
      where: {
        id: userId,
      },
      //typescript doesn't access underfined field 
        data: {
      ...(validatedData.name !== undefined && {
        name: validatedData.name,
      }),
      ...(validatedData.email !== undefined && {
        email: validatedData.email,
      }),
      ...(validatedData.phone !== undefined && {
        phone: validatedData.phone,
      }),
      ...(validatedData.townshipId !== undefined && {
        townshipId: validatedData.townshipId,
      }),
    },
       select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        townshipId: true,
        profileImage: true,
        mustChangePassword: true,
        createdAt: true,
      },
    });
      
    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user,
    });


  } catch (error) {
    next(error);
  }
}

export const deleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction
)=> {
  try {
    const userId = Number(req.params.id);
    
    if(!Number.isInteger(userId) || userId <= 0){
      return res.status(400).json({
        success: false,
        message: "Invalid user Id",
      });
      return; 
    }

   await prisma.user.delete({
      where: {
        id: userId,
      }
    });

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    })


  }
  catch(error){
    next(error);
  }
}

export const changePassword = async (
  req: Request,
  res: Response,
  next: NextFunction
)=> {
  try{
    //validate the request body
    const {currentPassword, newPassword} = changePasswordSchema.parse(req.body);
    
    //get user id from JWT payload
    const userId = res.locals.user.id;

    //find user in database
    const user = await prisma.user.findUnique({
      where: { 
        id: userId,
      }
    })

    if(!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    //compare current password with stored hashed password
    const isPasswordValid = await comparePassword(currentPassword, user.password);


    if(!isPasswordValid){
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }
      

    //hash the new password
    const hashedPassword = await hashPassword(newPassword);

    //update the user's password in the database
    await prisma.user.update({
      where: {
              id: userId,
             },  
      data: {
        password: hashedPassword,
        mustChangePassword: false,
      }      
    })
    
     return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  }
  catch(error){
    next(error)
  }
}

export const getMyProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Get logged-in user's ID from JWT
    const userId = res.locals.user.id;

    // Find the logged-in user
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        profileImage: true,
        townshipId: true,
        mustChangePassword: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};
