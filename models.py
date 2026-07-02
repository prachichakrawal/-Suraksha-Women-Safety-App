from sqlalchemy import Column, Integer,String,Float,DateTime
from datetime import datetime
from database import Base

#Table1 : Emergency Alert
class SOSAlert(Base):
    __tablename__="sos_alerts"

    id        = Column(Integer,primary_key=True,index=True)
    user_name = Column(String,default="Unknown")
    latitude  = Column(Float,nullable=True)
    longitude = Column(Float,nullable=True)
    timestamp = Column(DateTime,default=datetime.now)
    status    = Column(String, default="active")

    #Table2 :Emergency contacts
    class Contact(Base):
        __tablename__= "contacts"
        id           = Column(Integer, primary_key=True, index=True)
        name         = Column(String)
        phone        = Column(String)
        user_id      = Column(String, default="default")


    #Table3 : Incident Reports
    class IncidentReport(Base):
         __tablename__= "incident_reports"

         id           = Column(Integer,primary_key=True)
         type         = Column(String)
         description  = Column(String, nullable=True)
         latitude     = Column(Float, nullable=True)
         longitude    = Column(Float, nullable=True)
         timestamp    = Column(DateTime, default=datetime.now)
         anonymous    = Column(Integer, default=1)


