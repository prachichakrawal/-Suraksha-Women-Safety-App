from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

#SQlite database file
SQLALCHEMY_DATABASE_URL = "sqlite:///./suraksha.db"

#Create engine
engine=create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread":False}
    #SQLite important line

)

#Sesson-cate with database
SessionLocal=sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

#Base class-all the models will inherit from this class
Base=declarative_base()

#Dependency-one session per request
def get_db():
    db=SessionLocal()
    try:
         yield db
    finally:
         db.close() 