import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple, Union

from sqlalchemy.orm import Session

from app import crud, models, schemas
from app.core.config import settings
from app.models.gamification import (
    Badge, UserBadge, Milestone, Streak, BadgeType, MilestoneType, StreakType
)

logger = logging.getLogger(__name__)

class GamificationService:
    """Service for handling all gamification features."""
    
    def __init__(self, db: Session):
        self.db = db
        self.bonus_rates = {
            "3_months": 0.02,  # 2% bonus for 3-month FD
            "6_months": 0.05,  # 5% bonus for 6-month FD
            "1_year": 0.10,    # 10% bonus for 1-year FD
        }
        
        # Initialize default badges if they don't exist
        self._initialize_default_badges()
        self._initialize_default_milestones()
    
    def _initialize_default_badges(self) -> None:
        """Ensure default badges exist in the database."""
        default_badges = [
            {"name": "First Investment", "description": "Made your first investment", "badge_type": BadgeType.INVESTMENT},
            {"name": "Saver", "description": "Saved ₹10,000 in total", "badge_type": BadgeType.SAVINGS},
            {"name": "Diversifier", "description": "Invested in 3 different asset classes", "badge_type": BadgeType.INVESTMENT},
            {"name": "Early Bird", "description": "Logged in for 7 consecutive days", "badge_type": BadgeType.ENGAGEMENT},
            {"name": "Goal Setter", "description": "Created your first financial goal", "badge_type": BadgeType.GOAL},
            {"name": "Risk Taker", "description": "Completed risk assessment", "badge_type": BadgeType.ASSESSMENT},
            {"name": "Quarterly Investor", "description": "Invested for 3 consecutive months", "badge_type": BadgeType.INVESTMENT},
            {"name": "Halfway There", "description": "Reached 50% of a financial goal", "badge_type": BadgeType.GOAL},
            {"name": "Goal Achiever", "description": "Achieved a financial goal", "badge_type": BadgeType.GOAL},
            {"name": "Loyal User", "description": "Used the app for 30 days", "badge_type": BadgeType.ENGAGEMENT},
        ]
        
        for badge_data in default_badges:
            existing = crud.badge.get_by_name(self.db, name=badge_data["name"])
            if not existing:
                crud.badge.create(self.db, obj_in=schemas.BadgeCreate(**badge_data))
    
    def _initialize_default_milestones(self) -> None:
        """Ensure default milestones exist in the database."""
        default_milestones = [
            {"name": "First ₹10,000", "description": "Save your first ₹10,000", "milestone_type": MilestoneType.SAVINGS, "target_value": 10000, "reward_points": 100},
            {"name": "Portfolio Builder", "description": "Invest in 3 different assets", "milestone_type": MilestoneType.INVESTMENT, "target_value": 3, "reward_points": 200},
            {"name": "Consistent Saver", "description": "Save for 3 months in a row", "milestone_type": MilestoneType.CONSISTENCY, "target_value": 3, "reward_points": 150},
            {"name": "Goal Setter", "description": "Create your first financial goal", "milestone_type": MilestoneType.GOAL, "target_value": 1, "reward_points": 50},
            {"name": "Goal Achiever", "description": "Achieve your first financial goal", "milestone_type": MilestoneType.GOAL, "target_value": 1, "reward_points": 200},
            {"name": "Knowledge Seeker", "description": "Complete 5 educational modules", "milestone_type": MilestoneType.LEARNING, "target_value": 5, "reward_points": 100},
            {"name": "Risk Taker", "description": "Complete risk assessment", "milestone_type": MilestoneType.ASSESSMENT, "target_value": 1, "reward_points": 50},
            {"name": "Early Bird", "description": "Log in for 7 consecutive days", "milestone_type": MilestoneType.ENGAGEMENT, "target_value": 7, "reward_points": 100},
            {"name": "Loyal User", "description": "Use the app for 30 days", "milestone_type": MilestoneType.ENGAGEMENT, "target_value": 30, "reward_points": 300},
            {"name": "Savings Champion", "description": "Save ₹1,00,000 in total", "milestone_type": MilestoneType.SAVINGS, "target_value": 100000, "reward_points": 500},
        ]
        
        for milestone_data in default_milestones:
            existing = crud.milestone.get_by_name(self.db, name=milestone_data["name"])
            if not existing:
                crud.milestone.create(self.db, obj_in=schemas.MilestoneCreate(**milestone_data))
    
    # Fixed Deposit Bonus Methods
    
    def calculate_fd_bonus(self, amount: float, duration_months: int) -> float:
        """
        Calculate bonus for fixed deposit based on amount and duration.
        
        Args:
            amount: Principal amount of the FD
            duration_months: Duration of the FD in months
            
        Returns:
            float: Bonus amount
        """
        if duration_months >= 12:
            return amount * self.bonus_rates["1_year"]
        elif duration_months >= 6:
            return amount * self.bonus_rates["6_months"]
        elif duration_months >= 3:
            return amount * self.bonus_rates["3_months"]
        return 0.0
    
    def get_fd_bonus_rates(self) -> Dict[str, float]:
        """Get the current FD bonus rates."""
        return self.bonus_rates
    
    # Badge Methods
    
    def award_badge(self, user_id: int, badge_name: str) -> Optional[UserBadge]:
        """
        Award a badge to a user if they haven't earned it already.
        
        Args:
            user_id: ID of the user
            badge_name: Name of the badge to award
            
        Returns:
            UserBadge if badge was awarded, None if user already has it
        """
        # Check if user already has this badge
        if crud.user_badge.has_badge(self.db, user_id=user_id, badge_name=badge_name):
            return None
            
        # Get the badge
        badge = crud.badge.get_by_name(self.db, name=badge_name)
        if not badge:
            logger.warning(f"Badge not found: {badge_name}")
            return None
            
        # Award the badge
        user_badge = crud.user_badge.create(
            self.db,
            obj_in=schemas.UserBadgeCreate(
                user_id=user_id,
                badge_id=badge.id,
                awarded_at=datetime.utcnow()
            )
        )
        
        # Log the badge award
        logger.info(f"Awarded badge '{badge_name}' to user {user_id}")
        
        return user_badge
    
    def get_user_badges(self, user_id: int) -> List[Dict]:
        """
        Get all badges for a user with details.
        
        Args:
            user_id: ID of the user
            
        Returns:
            List of badge dictionaries with details
        """
        user_badges = crud.user_badge.get_multi_by_user(self.db, user_id=user_id)
        
        result = []
        for user_badge in user_badges:
            badge = crud.badge.get(self.db, id=user_badge.badge_id)
            if badge:
                result.append({
                    "id": badge.id,
                    "name": badge.name,
                    "description": badge.description,
                    "badge_type": badge.badge_type,
                    "image_url": badge.image_url,
                    "awarded_at": user_badge.awarded_at,
                    "is_new": user_badge.is_new
                })
                
                # Mark as seen if it was new
                if user_badge.is_new:
                    crud.user_badge.mark_as_seen(self.db, user_badge_id=user_badge.id)
        
        return result
    
    def get_available_badges(self, user_id: int) -> List[Dict]:
        """
        Get all badges that the user hasn't earned yet.
        
        Args:
            user_id: ID of the user
            
        Returns:
            List of badge dictionaries that the user can earn
        """
        all_badges = crud.badge.get_multi(self.db)
        user_badges = {ub.badge_id for ub in crud.user_badge.get_multi_by_user(self.db, user_id=user_id)}
        
        return [
            {
                "id": badge.id,
                "name": badge.name,
                "description": badge.description,
                "badge_type": badge.badge_type,
                "image_url": badge.image_url,
                "progress": self._calculate_badge_progress(badge, user_id)
            }
            for badge in all_badges
            if badge.id not in user_badges
        ]
    
    def _calculate_badge_progress(self, badge: Badge, user_id: int) -> float:
        """Calculate progress towards earning a badge (0.0 to 1.0)."""
        # Default implementation - can be overridden for specific badge types
        return 0.0
    
    # Milestone Methods
    
    def check_milestone_completion(self, user_id: int, milestone_type: MilestoneType, progress_value: float) -> List[Dict]:
        """
        Check and update completion status of milestones for a user.
        
        Args:
            user_id: ID of the user
            milestone_type: Type of milestone to check
            progress_value: Current value to compare against milestone targets
            
        Returns:
            List of completed milestones with reward information
        """
        # Get relevant milestones that aren't yet completed by the user
        milestones = crud.milestone.get_by_type(
            self.db, 
            milestone_type=milestone_type,
            exclude_completed_by=user_id
        )
        
        completed = []
        for milestone in milestones:
            if progress_value >= milestone.target_value:
                # Award milestone
                user_milestone = crud.user_milestone.create(
                    self.db,
                    obj_in=schemas.UserMilestoneCreate(
                        user_id=user_id,
                        milestone_id=milestone.id,
                        completed_at=datetime.utcnow(),
                        reward_points=milestone.reward_points
                    )
                )
                
                # Add reward points to user
                self.add_reward_points(user_id, milestone.reward_points, f"Milestone: {milestone.name}")
                
                completed.append({
                    "milestone_id": milestone.id,
                    "name": milestone.name,
                    "description": milestone.description,
                    "reward_points": milestone.reward_points,
                    "completed_at": user_milestone.completed_at
                })
                
                logger.info(f"User {user_id} completed milestone: {milestone.name}")
        
        return completed
    
    def get_user_milestones(self, user_id: int) -> Dict[str, List[Dict]]:
        """
        Get all milestones for a user, categorized by completion status.
        
        Args:
            user_id: ID of the user
            
        Returns:
            Dictionary with 'completed' and 'in_progress' milestone lists
        """
        # Get all milestones
        all_milestones = crud.milestone.get_multi(self.db)
        
        # Get user's completed milestones
        user_milestones = {
            um.milestone_id: um 
            for um in crud.user_milestone.get_multi_by_user(self.db, user_id=user_id)
        }
        
        # Categorize milestones
        completed = []
        in_progress = []
        
        for milestone in all_milestones:
            progress = self._calculate_milestone_progress(milestone, user_id)
            
            milestone_data = {
                "id": milestone.id,
                "name": milestone.name,
                "description": milestone.description,
                "milestone_type": milestone.milestone_type,
                "target_value": milestone.target_value,
                "reward_points": milestone.reward_points,
                "progress": progress,
                "is_completed": progress >= 1.0
            }
            
            if milestone.id in user_milestones:
                milestone_data["completed_at"] = user_milestones[milestone.id].completed_at
                completed.append(milestone_data)
            else:
                in_progress.append(milestone_data)
        
        return {
            "completed": completed,
            "in_progress": sorted(in_progress, key=lambda x: x["progress"], reverse=True)
        }
    
    def _calculate_milestone_progress(self, milestone: Milestone, user_id: int) -> float:
        """Calculate progress towards a milestone (0.0 to 1.0)."""
        # Default implementation - should be overridden for specific milestone types
        return 0.0
    
    # Streak Methods
    
    def update_login_streak(self, user_id: int) -> Dict[str, int]:
        """
        Update the user's login streak.
        
        Args:
            user_id: ID of the user
            
        Returns:
            Dictionary with current streak information
        """
        today = datetime.utcnow().date()
        
        # Get or create streak record
        streak = crud.streak.get_by_user_and_type(
            self.db, 
            user_id=user_id, 
            streak_type=StreakType.LOGIN
        )
        
        if not streak:
            # New streak starting today
            streak = crud.streak.create(
                self.db,
                obj_in=schemas.StreakCreate(
                    user_id=user_id,
                    streak_type=StreakType.LOGIN,
                    current_streak=1,
                    longest_streak=1,
                    last_updated=today
                )
            )
            return {
                "current_streak": 1,
                "longest_streak": 1,
                "days_until_next_badge": max(0, 7 - 1)  # Next badge at 7 days
            }
        
        # Check if we already updated today
        if streak.last_updated == today:
            return {
                "current_streak": streak.current_streak,
                "longest_streak": streak.longest_streak,
                "days_until_next_badge": max(0, 7 - (streak.current_streak % 7))
            }
        
        # Check if yesterday was the last update (maintaining streak)
        yesterday = today - timedelta(days=1)
        if streak.last_updated == yesterday:
            new_streak = streak.current_streak + 1
        else:
            # Streak broken, reset to 1
            new_streak = 1
        
        # Update streak
        updated_streak = crud.streak.update(
            self.db,
            db_obj=streak,
            obj_in={
                "current_streak": new_streak,
                "longest_streak": max(new_streak, streak.longest_streak),
                "last_updated": today
            }
        )
        
        # Check for streak-based badges
        if new_streak in [7, 30, 90, 365]:
            self.award_badge(
                user_id=user_id,
                badge_name=f"{new_streak}-Day Streak"
            )
        
        return {
            "current_streak": updated_streak.current_streak,
            "longest_streak": updated_streak.longest_streak,
            "days_until_next_badge": max(0, 7 - (updated_streak.current_streak % 7))
        }
    
    def get_streak_info(self, user_id: int, streak_type: StreakType) -> Optional[Dict]:
        """
        Get streak information for a user.
        
        Args:
            user_id: ID of the user
            streak_type: Type of streak to get
            
        Returns:
            Dictionary with streak information, or None if no streak exists
        """
        streak = crud.streak.get_by_user_and_type(
            self.db, 
            user_id=user_id, 
            streak_type=streak_type
        )
        
        if not streak:
            return None
            
        return {
            "current_streak": streak.current_streak,
            "longest_streak": streak.longest_streak,
            "last_updated": streak.last_updated,
            "days_until_next_badge": max(0, 7 - (streak.current_streak % 7))
        }
    
    # Reward Points Methods
    
    def add_reward_points(self, user_id: int, points: int, reason: str) -> int:
        """
        Add reward points to a user's account.
        
        Args:
            user_id: ID of the user
            points: Number of points to add (can be negative)
            reason: Reason for the points (for history)
            
        Returns:
            New total points balance
        """
        # Get user profile
        user_profile = crud.user_profile.get_by_user_id(self.db, user_id=user_id)
        if not user_profile:
            # Create profile if it doesn't exist
            user_profile = crud.user_profile.create(
                self.db,
                obj_in=schemas.UserProfileCreate(
                    user_id=user_id,
                    reward_points=0
                )
            )
        
        # Update points
        new_balance = (user_profile.reward_points or 0) + points
        
        # Ensure balance doesn't go below zero
        new_balance = max(0, new_balance)
        
        # Update profile
        crud.user_profile.update(
            self.db,
            db_obj=user_profile,
            obj_in={"reward_points": new_balance}
        )
        
        # Log the transaction
        crud.reward_transaction.create(
            self.db,
            obj_in=schemas.RewardTransactionCreate(
                user_id=user_id,
                points=points,
                balance_after=new_balance,
                reason=reason
            )
        )
        
        # Check for reward-based badges
        self._check_reward_milestones(user_id, new_balance)
        
        return new_balance
    
    def _check_reward_milestones(self, user_id: int, points_balance: int) -> None:
        """Check and award badges based on reward points."""
        milestones = [
            (1000, "Points Collector"),
            (5000, "Points Master"),
            (10000, "Points Legend")
        ]
        
        for points, badge_name in milestones:
            if points_balance >= points:
                self.award_badge(user_id, badge_name)
    
    def get_reward_history(self, user_id: int, limit: int = 10) -> List[Dict]:
        """
        Get reward point transaction history for a user.
        
        Args:
            user_id: ID of the user
            limit: Maximum number of transactions to return
            
        Returns:
            List of reward transactions
        """
        transactions = crud.reward_transaction.get_multi_by_user(
            self.db, 
            user_id=user_id,
            limit=limit
        )
        
        return [
            {
                "id": txn.id,
                "points": txn.points,
                "balance_after": txn.balance_after,
                "reason": txn.reason,
                "created_at": txn.created_at
            }
            for txn in transactions
        ]
    
    # Progress Tracking Methods
    
    def track_investment_activity(self, user_id: int, amount: float, asset_type: str) -> None:
        """
        Track investment activity for gamification purposes.
        
        Args:
            user_id: ID of the user
            amount: Amount invested
            asset_type: Type of asset (e.g., 'stocks', 'mutual_funds', 'fd', 'crypto')
        """
        # Update total invested
        self._update_investment_total(user_id, amount)
        
        # Check for asset diversification badges
        self._check_diversification(user_id)
        
        # Check for investment amount milestones
        self.check_milestone_completion(
            user_id=user_id,
            milestone_type=MilestoneType.INVESTMENT,
            progress_value=self._get_investment_total(user_id)
        )
    
    def _update_investment_total(self, user_id: int, amount: float) -> None:
        """Update user's total invested amount."""
        # In a real implementation, this would update a user's investment total in the database
        pass
    
    def _get_investment_total(self, user_id: int) -> float:
        """Get user's total invested amount."""
        # In a real implementation, this would query the database
        return 0.0
    
    def _check_diversification(self, user_id: int) -> None:
        """Check if user has invested in multiple asset classes."""
        # In a real implementation, this would check the user's investment portfolio
        pass

# Create a singleton instance
gamification_service = None

def get_gamification_service(db: Session) -> GamificationService:
    """Get or create the gamification service instance."""
    global gamification_service
    if gamification_service is None:
        gamification_service = GamificationService(db)
    return gamification_service
