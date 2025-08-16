from .crud_user import user
from .crud_user_profile import user_profile
from .crud_user_settings import user_settings

# Import other CRUD modules as they are created
# from .crud_investment import investment
# from .crud_crypto import crypto
# from .crud_gamification import badge, milestone, streak

__all__ = [
    "user",
    "user_profile", 
    "user_settings",
]
