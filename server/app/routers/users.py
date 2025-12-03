from fastapi import APIRouter, Depends, HTTPException, Body
from app.models.user import UserResponse, UserInDB
from app.routers.auth import get_current_user
from app.database import get_database
from app.auth.security import encrypt_token, decrypt_token
from pydantic import BaseModel

router = APIRouter()

class UpdateProfileRequest(BaseModel):
    full_name: str | None = None
    github_token: str | None = None

class TokenResponse(BaseModel):
    github_token: str | None = None

@router.get("/me", response_model=UserResponse)
async def read_users_me(current_user: UserInDB = Depends(get_current_user)):
    # Check if token exists but don't return the encrypted string
    user_response = UserResponse(**current_user.dict())
    user_response.has_github_token = bool(current_user.github_token_encrypted)
    return user_response

@router.patch("/me", response_model=UserResponse)
async def update_user_profile(
    update_data: UpdateProfileRequest,
    current_user: UserInDB = Depends(get_current_user),
    db = Depends(get_database)
):
    update_fields = {}
    if update_data.full_name is not None:
        update_fields["full_name"] = update_data.full_name
    
    if update_data.github_token is not None:
        # Encrypt the token before saving
        encrypted = encrypt_token(update_data.github_token)
        update_fields["github_token_encrypted"] = encrypted

    if update_fields:
        await db.users.update_one(
            {"_id": current_user.id},
            {"$set": update_fields}
        )
        
        # Fetch updated user
        updated_user = await db.users.find_one({"_id": current_user.id})
        user_response = UserResponse(**updated_user)
        user_response.has_github_token = bool(updated_user.get("github_token_encrypted"))
        return user_response
    
    user_response = UserResponse(**current_user.dict())
    user_response.has_github_token = bool(current_user.github_token_encrypted)
    return user_response

@router.get("/me/token", response_model=TokenResponse)
async def get_decrypted_token(current_user: UserInDB = Depends(get_current_user)):
    # Helper endpoint to get the decrypted token for internal use or display (be careful)
    # Ideally, the frontend shouldn't need this often, but useful for the "ingest" flow if we want to pre-fill
    # For security, maybe we DON'T expose this to the frontend, but the backend uses it internally.
    # However, the user asked to "update profile and add, delete and update token".
    # Let's return it if requested, but maybe mask it?
    # For now, let's return it so the frontend can use it for the ingestion API call if needed.
    # ACTUALLY: The ingestion API should probably take the user's ID and fetch the token itself, 
    # rather than the frontend sending it back. But the current ingestion API expects a token.
    # Let's keep it simple: Frontend gets the token and sends it to ingest.
    
    token = decrypt_token(current_user.github_token_encrypted)
    return {"github_token": token}

@router.delete("/me")
async def delete_user_me(
    current_user: UserInDB = Depends(get_current_user),
    db = Depends(get_database)
):
    await db.users.delete_one({"_id": current_user.id})
    return {"message": "User deleted successfully"}
