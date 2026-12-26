from fastapi import Depends

from api.pilot_security import require_actor

dependencies = (Depends(require_actor),)
